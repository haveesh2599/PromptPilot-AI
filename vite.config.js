import { defineConfig, loadEnv } from 'vite'
import tailwind from 'tailwindcss'
import optimize from './api/optimize.js'

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, process.cwd(), 'SARVAM_')
  process.env.SARVAM_API_KEY ||= env.SARVAM_API_KEY || ''
  return {
    css: { postcss: {plugins:[tailwind({content:['./src/**/*.jsx']})]} },
    plugins:[{name:'local-api', configureServer(server){
      server.middlewares.use('/api/optimize', async (req,res)=>{
        res.setHeader('Content-Type','application/json')
        res.status = code => {res.statusCode=code;return res}
        res.json = data => res.end(JSON.stringify(data))
        try {
          let raw=''
          req.setEncoding('utf8')
          for await(const chunk of req){
            raw+=chunk
            if(raw.length>20000) return res.status(413).json({error:'Input too large'})
          }
          req.body=JSON.parse(raw||'{}')
          await optimize(req,res)
        } catch {res.status(400).json({error:'Invalid request'})}
      })
    }}]
  }
})
