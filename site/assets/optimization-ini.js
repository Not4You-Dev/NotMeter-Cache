(() => {
  const start = "; NOT METER OPTIMIZATION START";
  const end = "; NOT METER OPTIMIZATION END";
  const header = "[SystemSettings]";
  const fail = () => {
    throw new TypeError("Invalid Engine.ini");
  };

  function catalog(defs) {
    if (!Array.isArray(defs)) fail();
    const keys = new Map();
    for (const def of defs) {
      if (
        typeof def.key !== "string" ||
        !/^[a-z][a-z0-9_]*(?:\.[a-z0-9_]+)+$/i.test(def.key) ||
        /^sg\./i.test(def.key) ||
        keys.has(def.key.toLowerCase()) ||
        !Array.isArray(def.levels) ||
        !def.levels.length
      )
        fail();
      const bool = def.key.toLowerCase() === "r.ais.foliage.toggle";
      for (const value of def.levels) {
        if (bool ? typeof value !== "boolean" : !Number.isFinite(value)) fail();
      }
      keys.set(def.key.toLowerCase(), def);
    }
    return keys;
  }

  function changes(keys, values) {
    if (!values || typeof values !== "object" || Array.isArray(values)) fail();
    const fields = new Map();
    for (const [name, value] of Object.entries(values)) {
      const def = keys.get(name.toLowerCase());
      if (!def || def.key !== name || !def.levels.includes(value)) fail();
      fields.set(name.toLowerCase(), name + "=" + value);
    }
    return fields;
  }

  function block(fields, withHeader, newline) {
    if (!fields.size) return "";
    return [start, ...(withHeader ? [header] : []), ...fields.values(), end].join(newline);
  }

  function generate(defs, values) {
    return block(changes(catalog(defs), values), true, "\n");
  }

  function parse(text) {
    if (typeof text !== "string" || /[\0\uFFFD]/.test(text)) fail();
    const bom = text.startsWith("\uFEFF") ? "\uFEFF" : "";
    const source = text.slice(bom.length);
    const newline = source.match(/\r\n|[\r\n]/)?.[0] || "\r\n";
    const lines = source.split(/(\r\n|[\r\n])/);
    const rows = [];
    let owned = false;
    let section;
    let seenContent = false;
    for (let i = 0; i < lines.length; i += 2) {
      const raw = lines[i];
      const line = raw.trim();
      const ending = lines[i + 1] || "";
      if (!raw && !ending) continue;
      if (/^;\s*NOT\s+METER\s+OPTIMIZATION\b/i.test(line)) {
        const marker = line.toUpperCase().replace(/\s+/g, " ");
        if (!owned && marker === start) {
          owned = true;
          seenContent = false;
        } else if (owned && marker === end && section?.system) {
          owned = false;
        } else fail();
        continue;
      }
      const row = { raw, ending, owned };
      rows.push(row);
      if (!line || /^(?:;|#|\/\/)/.test(line)) continue;

      if (line.startsWith("[")) {
        const name = line
          .match(/^\[([^\]]+)\]\s*(?:(?:;|#|\/\/).*)?$/)?.[1]
          .trim()
          .toLowerCase();
        if (!name || /^(?:default)?scalabilitygroups$|gameusersettings/.test(name)) fail();
        row.section = true;
        row.system = name === "systemsettings";
        if (owned && (seenContent || !row.system)) fail();
        section = row;
      } else {
        if (!section || (owned && !section.system)) fail();
        if (!owned) section.owned = false;
        if (section.system) {
          const match = /^([+.!-]?)\s*([a-z0-9_.]+)\s*=\s*(.*)$/i.exec(line);
          if (!match && owned) fail();
          if (match) {
            row.operator = match[1];
            row.name = match[2].toLowerCase();
            row.value = match[3].split(/;|#|\/\//, 1)[0].trim();
          }
        }
      }
      if (owned) seenContent = true;
    }
    if (owned) fail();
    return { rows, bom, newline };
  }

  function read(defs, text) {
    const keys = catalog(defs);
    const values = {};
    for (const row of parse(text).rows) {
      const def = keys.get(row.name);
      if (!def) continue;
      delete values[def.key];
      if (row.operator) continue;
      const input = row.value;
      const value = /^(?:true|false)$/i.test(input)
        ? input.toLowerCase() === "true"
        : /^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(input)
          ? Number(input)
          : null;
      if (def.levels.includes(value)) values[def.key] = value;
    }
    return values;
  }

  function patch(defs, text, values) {
    const fields = changes(catalog(defs), values);
    const { rows, bom, newline } = parse(text);
    const kept = [];
    let insert = -1;
    let system = false;
    for (const row of rows) {
      if (row.owned) continue;
      if (row.section) {
        system = row.system;
        if (system) insert = kept.length + 1;
      }
      if (fields.has(row.name)) {
        if (row.operator) fail();
        const comment = row.raw.match(/(?:;|#|\/\/).*$/);
        if (!comment) continue;
        kept.push(row.raw.match(/^\s*/)[0] + comment[0] + row.ending);
      } else {
        kept.push(row.raw + row.ending);
      }
      if (system) insert = kept.length;
    }
    if (fields.size) {
      const content = block(fields, insert < 0, newline);
      const index = insert < 0 ? kept.length : insert;
      const prefix = index && !/[\r\n]$/.test(kept[index - 1]) ? newline : "";
      const suffix = index < kept.length || /[\r\n]$/.test(text) ? newline : "";
      kept.splice(index, 0, prefix + content + suffix);
    }
    return bom + kept.join("");
  }

  globalThis.NotMeterEngineIni = Object.freeze({ read, patch, generate });
})();
