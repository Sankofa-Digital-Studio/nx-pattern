import {neon} from '@neondatabase/serverless'
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store')
 if(req.method!=='GET')return res.status(405).end()
 try{
  if(!process.env.NX_READ_URL)return res.status(503).json({available:false})
  const sql=neon(process.env.NX_READ_URL)
  const [row]=await sql`SELECT id,municipality,period,target,status FROM pilot.public_target WHERE id='BS5'`
  if(!row)return res.status(404).json({available:false})
  return res.status(200).json(row)
 }catch{return res.status(503).json({available:false})}
}
