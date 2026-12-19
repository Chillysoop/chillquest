// Language checks apply to release notes, the feature catalog, history and planned work.
// Catch common leaks automatically. Review meaning as well as wording.
const fs=require('node:fs')
const path=require('node:path')
const source=file=>fs.readFileSync(path.join(__dirname,file),'utf8')
const cast=[...source('folk.js').matchAll(/\b([A-Z][a-z]+):\[[AFHVW],/g)].map(x=>x[1])
const scenes=['outposts.js','tales.js','far-tales.js','couriers.js','settlements.js'].flatMap(file=>
 [...source(file).matchAll(/(?:\b(?:name|title|place|foe):\s*|^ \['?)(?:')?([A-Z][^'\n]{2,48})'/gm)].map(m=>m[1]))
const names=[...cast,...scenes,'The Last Ferry','The Stolen Voices','Undertow Bell','Spore Crown','Queen of Silence','Bramblecrown','Gilded King','Astral Colossus']
const specific=new RegExp('\\b(?:'+names.map(n=>n.replace(/[.*+?^\x24{}()|[\]\\]/g,'\\$&')).join('|')+')\\b','u')
const detail=/\b(?:one|two|three|four|five|six|seven|eight|nine|ten|twelve|\d+)\s+(?:named\s+|rescued\s+|optional\s+|new\s+)?(?:quests?|characters?|residents?|merchants?|assignments?|stories|travelers?|guards?|villages?|npcs?|bosses?|dungeons?|chapters?|potions?|trophies|branches|choices?|scenes?|levels?|districts?|kills?|seconds?)\b|\b(?:chapter|level|phase|district)\s+(?:[ivx]+|\d+|one|two|three)\b|\d+\s*%|[“”]|\b(?:one fewer|removes? a guard|after rescuing|after defeating|if you choose|spoiler alert)\b/i
module.exports=function validate(title,body){
 if(specific.test(title+' '+body)||detail.test(title+' '+body))
    throw Error('Describe the system and player impact without names, story beats, counts or solutions in '+title)
 const generic=/\b(?:a new look|fresh look|more immersive|quality of life|various (?:fixes|changes)|miscellaneous|general improvements|more polish|feels better|better experience|visual overhaul|bug fixes|improved visuals|and more)\b/i
 const guide=/(?:^|[.!?]\s+)(?:visit|rescue|enter|go to|head to|open|click|tap|press|find|take|choose|meet|defeat|walk|listen|watch|look for|smash|burn|follow|reach|return to)\b|(?:\banvil\b|offers? bread|white heron|red scarf|\d+ (?:gold|star ore)\b|one fewer ghost|\byour hero\b|\byou can\b|\byou’ll\b)/i
 if(!title.trim()||generic.test(title+' '+body)||/^(?:new|updated|better|improved|polished|clearer|enhanced)\s+(?:art|music|graphics|sounds?|combat|animation|menus?|warnings?|exploration|gameplay|visuals?)$/i.test(title))
   throw Error('Name the feature or defect in '+title)
 if(guide.test(title)||guide.test(body)||body.includes(' | '))throw Error('Move walkthroughs and scene details to the player guide. Describe the system in '+title)
 if(body.trim().split(/\s+/).length<9||!/[.!?]$/.test(body))throw Error('Explain the scope and player impact in '+title)
 return body
}
