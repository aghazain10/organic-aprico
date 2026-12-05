export default defineNitroPlugin(() => {
  if (process.env.ADMIN_PASSWORD && process.env.DATABASE_URL && process.env.RESEND_API_KEY) return
  try {
    process.loadEnvFile()
  } catch {
    /* no .env in cwd — rely on process environment */
  }
})
