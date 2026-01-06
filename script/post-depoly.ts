type StartConfig = {
  testSuiteID: string
  environmentID?: string
  environmentURL?: string
  token?: string
}

const API_URL = 'https://api.test-ai.com'

async function startTestSuite(config: StartConfig) {
  const { testSuiteID, environmentID, environmentURL } = config
  const token = config.token ?? process.env.SHIPLIGHT_API_TOKEN;
  if (!token) {
    throw new Error('Token is required')
  }
  if (!testSuiteID) {
    throw new Error('Test suite id is required')
  }

  const response = await fetch(`${API_URL}/v1/test-run/test-suite/${testSuiteID}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({
      environment: { id: environmentID, url: environmentURL },
      testContext: {},
      trigger: "CICD"
    })
  })

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`)
  }

  return await response.json()
}

const testSuiteID = process.env.TEST_SUITE_ID?.split(',');

if (testSuiteID) {
  for (const id of testSuiteID) {
    console.log(`Starting test suite ${id}`)
    startTestSuite({
      testSuiteID: id.trim(),
    })
  }
}