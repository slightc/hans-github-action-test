type StartConfig = {
  testSuiteID: string;
  environmentID?: string;
  environmentURL?: string;
  token?: string;
};

const API_URL = "https://api.shiplight.ai";

async function startTestSuite(config: StartConfig) {
  const { testSuiteID, environmentID, environmentURL } = config;
  const token = config.token ?? process.env.SHIPLIGHT_API_TOKEN;
  if (!token) {
    throw new Error("Token is required");
  }
  if (!testSuiteID) {
    throw new Error("Test suite id is required");
  }

  const response = await fetch(
    `${API_URL}/v1/test-run/test-suite/${testSuiteID}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        environment: { id: environmentID, url: environmentURL },
        testContext: {},
        trigger: "GITHUB_ACTION",
      }),
    }
  );

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }

  return await response.json();
}

async function main() {
  try {
    if (process.env.WORKERS_CI_BRANCH !== "main") {
      console.log("Not main branch, skipping");
      return;
    }
    const token = process.env.SHIPLIGHT_API_TOKEN;
    const testSuiteID = process.env.TEST_SUITE_ID?.split(",");

    if(!token) {
      console.log("SHIPLIGHT_API_TOKEN is not set, skipping");
      return;
    }
    if(!testSuiteID) {
      console.log("TEST_SUITE_ID is not set, skipping");
      return;
    }

    if (testSuiteID) {
      for (const id of testSuiteID) {
        console.log(`Starting test suite ${id}`);
        startTestSuite({
          testSuiteID: id.trim(),
          token,
        }).catch((error) => {
          console.error(error);
        });
      }
    }
  } catch (error) {
    console.error(error);
  }
}

main();


