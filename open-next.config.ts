import { defineCloudflareConfig } from '@opennextjs/cloudflare'

export default defineCloudflareConfig({
  // Next.js 14.2.x is end-of-life but this is a small virtual-league app.
  // Using the flag is the pragmatic path since OpenNext v1.21.1 predates
  // the policy update that blocks 14.x.
})
