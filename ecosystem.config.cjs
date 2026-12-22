module.exports = {
  apps: [
    {
      name: "meowdee-api",
      cwd: __dirname,
      script: "server/dist/index.js",
      exp_backoff_restart_delay: 1000,
      env: {
        NODE_ENV: "production",
        PORT: 3001,
        ENV_FILE: "/home/deploy/meowdee.env",
      },
    },
  ],
};
