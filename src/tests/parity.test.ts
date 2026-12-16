import { join } from "node:path";
import { readdirSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";
import request from "supertest";
import createApp from "../app.js";
import { createFakeLogger } from "./test_helper.js";
import type { HealthChecker } from "../repository/HealthRepository.js";

type ResultObj = {
  request: {
    method: string;
    path: string;
    headers?: Record<string, string>;
    body?: Record<string, unknown>;
  };
  response: {
    status: number;
    headers?: Record<string, string>;
    body?: unknown;
  };
};

const paritySkipFilePath = join(
  import.meta.dirname,
  "../../contract/parity-skip.json",
);
const paritySkipContent = readFileSync(paritySkipFilePath, "utf-8");
const paritySkipObj = JSON.parse(paritySkipContent);

const goldenDirPath = join(import.meta.dirname, "../../contract/golden");
const goldenDir = readdirSync(goldenDirPath);

const { logger } = createFakeLogger();
const fakeRepo: HealthChecker = { ping: async () => {} };
const app = createApp(logger, fakeRepo);
const paritySkipObjKeys = Object.keys(paritySkipObj);

goldenDir.forEach((dir) => {
  if (!dir.endsWith(".json")) return;

  const fileName = dir.slice(0, -5);
  if (paritySkipObjKeys.includes(fileName)) {
    test.skip(`${fileName} (skipped: ${paritySkipObj[fileName]})`, () => {});
  } else {
    test(`${fileName}`, async () => {
      const caseObj = importJSON(fileName);
      const resultObj = extractReqRes(caseObj);

      let response;
      switch (resultObj.request.method) {
        case "GET":
          response = await request(app).get(resultObj.request.path);
          break;
        case "POST":
          response = await request(app)
            .post(resultObj.request.path)
            .set(resultObj.request.headers ?? {})
            .send(resultObj.request.body);
          break;
        default:
          throw new Error(`${resultObj.request.method} is not supported!`);
      }

      expect(response.status).toBe(resultObj.response.status);
      if (resultObj.response.headers !== undefined) {
        expect(response.headers["content-type"]?.split(";")[0]).toBe(
          resultObj.response.headers["content-type"],
        );
        expect(response.body).toEqual(resultObj.response.body);
      }
    });
  }
});

function importJSON(fileName: string) {
  const filePath = join(goldenDirPath, `${fileName}.json`);
  const fileContent = readFileSync(filePath, "utf-8");
  return fileContent;
}

function extractReqRes(caseText: string): ResultObj {
  const caseObj = JSON.parse(caseText);
  const request = caseObj.request;
  const response = caseObj.response;
  return { request, response };
}
