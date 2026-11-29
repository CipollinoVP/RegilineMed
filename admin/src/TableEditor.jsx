import { useRef } from "react";
import { readCsvFile } from "./csv.js";

/**
 * Редактор таблицы: массив строк, первая строка — заголовок.
 * Изменения отдаются наверх через onChange(newRows).
 */
export default function TableEditor({ label, rows, onChange }) {
  const fileRef = useRef(null);
  const width = Math.max(1, ...rows.map((r) => r.length));
  const grid = rows.map((r) => Array.from({ length: width }, (_, i) => r[i] ?? ""));

  const setCell = (r, c, value) =>
    onChange(grid.map((row, ri) => (ri === r ? row.map((v, ci) => (ci === c ? value : v)) : row)));

  const addRow = () => onChange([...(grid.length ? grid : [Array(width).fill("")]), Array(width).fill("")]);
  const removeRow = (r) => onChange(grid.filter((_, ri) => ri !== r));
  const addCol = () => onChange((grid.length ? grid : [[]]).map((row) => [...row, ""]));
  const removeCol = (c) => {
    if (width <= 1) return;
    onChange(grid.map((row) => row.filter((_, ci) => ci !== c)));
  };
  const moveRow = (r, dir) => {
    const to = r + dir;
    if (to < 1 || to >= grid.length) return; // заголовок не двигаем
    const next = [...grid];
    [next[r], next[to]] = [next[to], next[r]];
    onChange(next);
  };

  const importCsv = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (grid.length && !confirm(`Заменить таблицу «${label}» содержимым файла?`)) return;
    try {
      onChange(await readCsvFile(file));
    } catch {
      alert("Не удалось прочитать файл");
    }
  };

  return (
    <fieldset className="table-editor">
      <legend>{label}</legend>

      {grid.length === 0 ? (
        <p className="muted">Таблица пустая.</p>
      ) : (
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th className="row-tools" />
                {grid[0].map((_, c) => (
                  <th key={c}>
                    <button
                      type="button"
                      className="icon"
                      title="Удалить колонку"
                      disabled={width <= 1}
                      onClick={() => removeCol(c)}
                    >
                      ×
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {grid.map((row, r) => (
                <tr key={r} className={r === 0 ? "header-row" : ""}>
                  <td className="row-tools">
                    {r > 0 && (
                      <>
                        <button type="button" className="icon" title="Выше" onClick={() => moveRow(r, -1)}>↑</button>
                        <button type="button" className="icon" title="Ниже" onClick={() => moveRow(r, 1)}>↓</button>
                      </>
                    )}
                    <button type="button" className="icon danger" title="Удалить строку" onClick={() => removeRow(r)}>×</button>
                  </td>
                  {row.map((value, c) => (
                    <td key={c}>
                      <textarea
                        rows={1}
                        value={value}
                        placeholder={r === 0 ? "Заголовок" : ""}
                        onChange={(e) => setCell(r, c, e.target.value)}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="toolbar">
        <button type="button" onClick={addRow}>+ строка</button>
        <button type="button" onClick={addCol}>+ колонка</button>
        <button type="button" onClick={() => fileRef.current?.click()}>Загрузить CSV</button>
        {grid.length > 0 && (
          <button
            type="button"
            className="danger"
            onClick={() => confirm(`Очистить таблицу «${label}»?`) && onChange([])}
          >
            Очистить
          </button>
        )}
        <input ref={fileRef} type="file" accept=".csv,text/csv" hidden onChange={importCsv} />
      </div>
      <p className="hint">Первая строка — заголовок таблицы.</p>
    </fieldset>
  );
}
