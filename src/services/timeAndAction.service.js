import { createRequire } from "module";
import { getConnection, closeConnection } from "../constants/db.connection.js";

const require = createRequire(import.meta.url);
const oracledb = require("oracledb");

const TIME_AND_ACTION_SQL = `
SELECT A.STYLEGROUP,A.STYLENO,A.GRP,A.ORDERNO,A.COLOR,A.PODATE,A.SHIPDATE,
A.PID,A.PROCESSNAME,A.BUYERCODE,A.AVADAYS,A.ORDERQTY,A.REQQTY,
A.INHQTY,A.SHIPQTY,
"Planned Date",
"Revised Date",
"Actual Date",
"Reasons for delay",
"Performance",
"Qty Performance" FROM 
(WITH STYLEDETAIL AS (
SELECT LISTAGG(A.STYLEGROUP1,',') WITHIN GROUP(ORDER BY 1) STYLEGROUP,A.GTNORDERENTRYID,MAX(A.BPODATE) BPODATE FROM (
SELECT A.GTNORDERENTRYID,B.STYLEGROUP STYLEGROUP1,MAX(A.BPODATE) BPODATE FROM GTNORDERSTYLECOMBODET  A
JOIN GTSTYLEGROUPMAST B ON A.STYLEGROUP = B.GTSTYLEGROUPMASTID
GROUP BY A.GTNORDERENTRYID,B.STYLEGROUP
) A
GROUP BY A.GTNORDERENTRYID
),
ORDCOLOR AS (
SELECT A.ORDERNO,LISTAGG(A.COLOR,',') WITHIN GROUP(ORDER BY 1) COLOR,SUM(A.ORDERQTY) ORDERQTY FROM 
(
SELECT A.ORDERNO,A.COLOR,SUM(A.SHIPQTY) ORDERQTY FROM ORDERALLOWDETLP A
GROUP BY A.ORDERNO,A.COLOR
) A
GROUP BY A.ORDERNO
),
SHIPDATE AS (
SELECT A.GTNORDERENTRYID,MAX(A.SHIPDATE) SHIPDATE FROM GTNORDERSHIPINFO A
GROUP BY A.GTNORDERENTRYID
),
REQQTY AS (
SELECT A.ORDERNO,SUM(A.GQTY) REQQTY FROM GTDYEDFABPRODETAILS A
GROUP BY A.ORDERNO
),
INHQTY AS (
SELECT ORDERNO,SUM(ISSUEQTY) INHQTY FROM FSISSQTY
GROUP BY ORDERNO
),
SHIPQTY AS (
SELECT A.ORDERNO,SUM(B.DELQTY1) SHIPQTY FROM GTSHIPDEL A
JOIN GTSHIPDELDET B ON A.GTSHIPDELID = B.GTSHIPDELID
GROUP BY A.ORDERNO
)
SELECT D.STYLEGROUP,B.STYLEREFNO STYLENO,A.ORDERNO GRP,A.ORDERNO,E.COLOR,D.BPODATE PODATE,F.SHIPDATE,
A.ORDNO PID,A.PROCESSNAME,
TO_CHAR(A.TARGETDT,'DD-Mon-YYYY') "Planned Date",
TO_CHAR(A.RTARGETDT,'DD-Mon-YYYY') "Revised Date",
TO_CHAR(A.CDT,'DD-Mon-YYYY') "Actual Date",
A.UCMTS "Reasons for delay",
CASE WHEN A.CDT <= A.TARGETDT THEN '100%'
WHEN A.CDT BETWEEN A.TARGETDT AND (A.TARGETDT+1) THEN '85%'
WHEN A.CDT BETWEEN (A.TARGETDT+1) AND (A.TARGETDT+2) THEN '75%'
WHEN A.CDT BETWEEN (A.TARGETDT+2) AND (A.TARGETDT+3) THEN '50%'
WHEN A.CDT > (A.TARGETDT+3) THEN '50%' ELSE '0%' END "Performance",
TO_CHAR(ROUND(A.CQTY/A.QTY*100,2)||CASE WHEN ROUND(A.CQTY/A.QTY*100,2) > 0 THEN '%' ELSE '' END ) "Qty Performance",
C.BUYERCODE,F.SHIPDATE-TO_DATE(SYSDATE) AVADAYS,E.ORDERQTY,G.REQQTY,
H.INHQTY,I.SHIPQTY 
FROM TANDATABLE A 
JOIN GTNORDERENTRY B ON B.ORDERNO=A.ORDERNO
JOIN GTBUYERMAST C ON C.GTBUYERMASTID=B.BUYER
JOIN STYLEDETAIL D ON D.GTNORDERENTRYID = B.GTNORDERENTRYID
JOIN ORDCOLOR E ON E.ORDERNO = A.ORDERNO
JOIN SHIPDATE F ON F.GTNORDERENTRYID = B.GTNORDERENTRYID
JOIN REQQTY G ON G.ORDERNO = A.ORDERNO
LEFT JOIN INHQTY H ON H.ORDERNO = A.ORDERNO
LEFT JOIN SHIPQTY I ON I.ORDERNO = A.ORDERNO
WHERE UPPER(A.COMPCODE) <> 'PSS' AND UPPER(C.BUYERCODE) NOT LIKE 'PSS1%'
) A
ORDER BY ORDERNO,PID
`;

const MILESTONE_TYPES = [
  { key: "Planned Date", ord: 1 },
  { key: "Revised Date", ord: 1.1 },
  { key: "Actual Date", ord: 2 },
  { key: "Reasons for delay", ord: 3 },
  { key: "Performance", ord: 4 },
  { key: "Qty Performance", ord: 5 },
];

export async function getTimeAndAction(req, res) {
  let connection;
  try {
    connection = await getConnection(res);
    if (!connection) return;

    const result = await connection.execute(TIME_AND_ACTION_SQL, [], {
      outFormat: oracledb.OUT_FORMAT_OBJECT,
    });

    const expanded = [];
    for (const row of result.rows || []) {
      for (const m of MILESTONE_TYPES) {
        expanded.push({
          STYLEGROUP: row.STYLEGROUP,
          STYLENO: row.STYLENO,
          GRP: `${row.GRP || row.ORDERNO}${m.key}`,
          ORDERNO: row.ORDERNO,
          COLOR: row.COLOR,
          PODATE: row.PODATE,
          SHIPDATE: row.SHIPDATE,
          PID: row.PID,
          PROCESSNAME: row.PROCESSNAME,
          CID: row[m.key] ?? null,
          BUYERCODE: row.BUYERCODE,
          AVADAYS: row.AVADAYS,
          ORDERQTY: row.ORDERQTY,
          REQQTY: row.REQQTY,
          INHQTY: row.INHQTY,
          SHIPQTY: row.SHIPQTY,
          TYPENAME: m.key,
          ORD: m.ord,
        });
      }
    }

    expanded.sort((a, b) => {
      const ordCmp = String(a.ORDERNO ?? "").localeCompare(String(b.ORDERNO ?? ""));
      if (ordCmp !== 0) return ordCmp;
      const pidCmp = Number(a.PID ?? 0) - Number(b.PID ?? 0);
      if (pidCmp !== 0) return pidCmp;
      return a.ORD - b.ORD;
    });

    const data = expanded.map((item, idx) => ({
      ...item,
      SNO: idx + 1,
    }));

    return res.json({ statusCode: 0, data });
  } catch (err) {
    console.error("Time and Action query error:", err);
    return res.status(500).json({ statusCode: 1, error: err.message });
  } finally {
    await closeConnection(connection);
  }
}

export async function getTimeAndActionFilters(req, res) {
  let connection;
  try {
    connection = await getConnection(res);
    if (!connection) return;

    const [compRes, buyerRes] = await Promise.all([
      connection.execute(
        `SELECT DISTINCT A.COMPCODE FROM TANDATABLE A WHERE A.COMPCODE IS NOT NULL AND UPPER(A.COMPCODE) <> 'PSS' ORDER BY A.COMPCODE`,
        [],
        { outFormat: oracledb.OUT_FORMAT_OBJECT }
      ),
      connection.execute(
        `SELECT DISTINCT C.BUYERCODE FROM TANDATABLE A JOIN GTNORDERENTRY B ON B.ORDERNO = A.ORDERNO JOIN GTBUYERMAST C ON C.GTBUYERMASTID = B.BUYER WHERE C.BUYERCODE IS NOT NULL AND UPPER(A.COMPCODE) <> 'PSS' AND UPPER(C.BUYERCODE) NOT LIKE 'PSS1%' ORDER BY C.BUYERCODE`,
        [],
        { outFormat: oracledb.OUT_FORMAT_OBJECT }
      ),
    ]);

    return res.json({
      statusCode: 0,
      companies: (compRes.rows || []).map((r) => r.COMPCODE),
      buyers: (buyerRes.rows || []).map((r) => r.BUYERCODE),
    });
  } catch (err) {
    console.error("Time and Action filters error:", err);
    return res.status(500).json({ statusCode: 1, error: err.message });
  } finally {
    await closeConnection(connection);
  }
}

export async function refreshTimeAndAction(req, res) {
  let connection;
  try {
    connection = await getConnection(res);
    if (!connection) return;

    await connection.execute(`BEGIN TIMEANDACTIONSQL; END;`, [], {
      autoCommit: true,
    });

    return res.json({
      statusCode: 0,
      message: "Time and Action procedure executed successfully",
    });
  } catch (err) {
    console.error("TIMEANDACTIONSQL execution error:", err);
    return res.status(500).json({ statusCode: 1, error: err.message });
  } finally {
    await closeConnection(connection);
  }
}
