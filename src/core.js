export const options={
  target:['ChatGPT','Claude','Gemini','General'],
  category:['General','Coding','Learning','Writing','Research','Marketing'],
  language:['English','Kannada','Hindi','Same as input'],
  style:['Balanced','Concise','Detailed']
}
export const defaults=Object.fromEntries(Object.entries(options).map(([k,v])=>[k,v[0]]))
export const layouts={
 ChatGPT:'Use short headings for task, context, and output.',
 Claude:'Separate task, context, and output using XML tags.',
 Gemini:'Use numbered instructions followed by an output specification.',
 General:'Use clear plain text instructions.'
}
export const hints={
 Coding:'Include runnable code, setup steps and a small test case.',
 Learning:'Start with an analogy, then give a worked example and a practice question.',
 Writing:'Preserve the author’s voice and make each paragraph serve one purpose.',
 Research:'Distinguish evidence from assumptions and cite verifiable sources.',
 Marketing:'Identify the audience, main benefit and a single call to action.',
 General:'Give an actionable answer and a concrete example where useful.'
}
export function template({prompt,target,category,style}){
 const parts=[prompt.trim(),hints[category]+' Ask about missing requirements before making assumptions.',
 ({Concise:'Keep the answer under 100 words.',Balanced:'Use short sections and a brief summary.',Detailed:'Explain the steps, trade-offs and edge cases.'})[style]]
 const labels=['Task','Guidance','Output']
 return parts.map((p,i)=>target==='Claude'?'<'+labels[i]+'>'+p+'</'+labels[i]+'>':
 (target==='Gemini'?(i+1)+'. ':'')+labels[i]+'\n'+p).join('\n\n')
}
const checks=[
 ['Goal',/create|build|explain|draft|design|write|plan|generate|compare|summari[sz]e|teach|develop|make|solve|analyse|analyze|help|ಮಾಡ|ಬರೆಯ|ವಿವರ|बना|लिख|समझा/i,'Name the action you want.'],
 ['Audience',/audience|beginners?|students?|readers?|users?|customers?|for (a |an |my |the )?\w+ (team|class|club)|ವಿದ್ಯಾರ್ಥಿ|छात्र|शुरुआत/i,'Who will use the answer?'],
 ['Format',/table|list|code|steps|section|summary|paragraph|format|json|bullet|outline|email|script|example|ಪಟ್ಟಿ|ಉದಾಹರಣೆ|सूची|उदाहरण/i,'Specify the format, such as steps or a table.'],
 ['Constraints',/\d|avoid|must|without|only|under|limit|keep|preserve|before|within|ಮಾತ್ರ|केवल/i,'Set a length, limit or condition.']
]
export function score(s){
 const items=checks.map(([label,re,hint])=>({label,hint,ok:re.test(s)}))
 return {items,value:items.filter(x=>x.ok).length*25}
}
