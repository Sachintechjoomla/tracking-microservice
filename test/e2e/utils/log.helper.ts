export function logResponse(label: string, res: { status: number; body: any }) {
  // Mirror the style used in user-microservice logs
  // Useful to quickly see what the app returned in CI/local runs
  // eslint-disable-next-line no-console
  console.log(
    JSON.stringify(
      {
        label,
        status: res.status,
        body: res.body,
      },
      null,
      2,
    ),
  );
}


