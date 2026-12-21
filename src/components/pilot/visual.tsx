import s from "./journey.module.css";
export function Visual({ visual }: { visual: string }) {
  const [kind, body] = visual.split(":");
  if (!body) return null;
  if (kind === "row")
    return (
      <div className={s.row}>
        {body.split("|").map((v, i) => (
          <strong key={i}>{v}</strong>
        ))}
      </div>
    );
  if (kind === "dots")
    return (
      <div className={s.dots} aria-hidden>
        {body.split(",").map((v, i) => (
          <div key={i}>
            {Array.from({ length: Number(v) }, (_, j) => (
              <i key={j} />
            ))}
          </div>
        ))}
      </div>
    );
  const data = body.split("|").map((entry) => entry.split(","));
  const max = Math.max(...data.map(([, v]) => Number(v)));
  return (
    <table className={s.visual}>
      <tbody>
        {data.map(([name, v]) => (
          <tr key={name}>
            <th scope="row">{name}</th>
            {kind === "bars" && (
              <td aria-hidden>
                <span style={{ width: (100 * Number(v)) / max + "%" }} />
              </td>
            )}
            <td>{v}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
