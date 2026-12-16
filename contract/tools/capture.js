import { join } from "node:path";
import { readFile, writeFile } from "node:fs/promises";

const BASEURL = process.env.DJANGO_URL ?? "http://localhost:8000";

try {
  const casesArray = await importJSON("cases.json");

  for (let i = 0; i < casesArray.length; i++) {
    const currentCase = casesArray[i];
    const response = await fetchResponse(currentCase);
    const responseObj = await buildResponseObj(response, currentCase.name);
    const requestObj = buildRequestObj(currentCase);
    await writeResult(requestObj, responseObj, currentCase.name);
  }
} catch (err) {
  process.exitCode = 1;
  console.error(err);
}

async function importJSON(fileName) {
  const filePath = join(import.meta.dirname, "..", fileName);
  const content = await readFile(filePath, "utf8");
  const contentArray = JSON.parse(content);
  return contentArray;
}

async function fetchResponse(caseObj) {
  let { method, path, headers, body } = caseObj;
  body = body === undefined ? undefined : JSON.stringify(body);
  const response = await fetch(BASEURL + path, { method, headers, body });
  return response;
}

function buildRequestObj(caseObj) {
  const requestObj = {
    method: caseObj.method,
    path: caseObj.path,
    headers: caseObj.headers,
    body: caseObj.body,
  };
  return requestObj;
}

async function buildResponseObj(res, caseName) {
  const status = res.status;
  if (status === 404) {
    return {
      status: status,
    };
  }

  const text = await res.text();
  const contentType = res.headers.get("content-type") ?? "";

  let body;
  if (contentType.includes("application/json")) {
    try {
      body = JSON.parse(text);
    } catch (err) {
      throw new Error(
        `Case "${caseName}": content-type is JSON but the body is not valid JSON`,
        { cause: err },
      );
    }
  } else {
    body = text;
  }

  const responseObj = {
    status: status,
    headers: { "content-type": contentType },
    body: body,
  };
  return responseObj;
}

async function writeResult(request, response, fileName) {
  const filePath = join(
    import.meta.dirname,
    "..",
    "golden",
    `${fileName}.json`,
  );
  const result = { request, response };
  const resultStringified = JSON.stringify(result, null, 2) + "\n";
  await writeFile(filePath, resultStringified);
}
