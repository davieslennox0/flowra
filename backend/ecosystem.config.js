module.exports = {
  apps: [
    {
      name: "flowra-api",
      script: "uvicorn",
      args: "main:app --host 0.0.0.0 --port 8001",
      cwd: "/home/flowra/backend",
      interpreter: "python3",
    },
  ],
};
