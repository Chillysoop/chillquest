// Each structure is baked into one static mesh by the sculpted scenery module.
export function buildShapes({drawing,cast,quad,rod,ball,ivory,black,green,copper,light,teal}){
  function kiln(root,x,z){
    const b=drawing(root,x,0,z)
    cast(root,x-.45,z,2.14,1.46)
    const mouth=0x3a2130
    b.lathe(0xbb4830,[[1.27,0],[1.35,.32],[1.18,1.85],[1,2.33],[.53,2.88],[.41,3.98]],[-1,0,0])
    for(const [r,y,d,c] of [[1.37,.16,.17,black],[1.08,2.29,.11,light],[.61,2.94,.065,black],[.55,3.83,.15,green],[.6,4,.07,light]]){
      b.shape(rod,c,[-1,y,0],[r,2*d,r])
    }
    b.shape(rod,black,[-1,4.08,0],[.37,.04,.37])
    for(const [r,y,c,a] of [[.99,1.03,0x873631,1.02],[.81,1,mouth,1.12],[.65,.74,0xfb6426,1.195],[.45,.63,0xffb932,1.26]]){
      b.shape(ball,c,[-1,y,a],[r,r*1.15,.139])
    }
    for(const i of [-1,0,1])b.stick(ivory,[-1+i*.18,.44,1.41],[-.89+i*.18,i?1:1.3,1.4],.143,true)
    b.shape(quad,black,[-1,.38,1.35],[1.89,.16,.71])
    b.lathe(0x794335,[[.49,0],[.39,.67],[.45,.85],[0,.85]],[1.6,0,1.29])
    b.lathe(0x30485a,[[.52,.81],[.51,.91],[.23,1.03],[.21,1.18],[.51,1.3],[0,1.32]],[1.6,0,1.29],[1.05,1,.84])
    b.shape(quad,0x8ea3a3,[1.6,1.37,1.29],[1.25,.19,.66])
    b.stick(0xa8bcb5,[1.07,1.29,1.29],[.49,1.45,1.29],.21,true)
    for(const y of [.14,.68])b.shape(rod,black,[1.6,y,1.29],[y<.2?.49:.444,.087,y<.2?.49:.444])
    b.finish()
  }
  function rails(root,x,z,road,along=false){
    const b=drawing(root,x,.08,z),len=along?1.75:2.79,count=along?2:4
    for(const s of [-1,1]){
      const point=(i,y)=>{
        const u=len*(2*i/count-1)
        return along?[s*1.77,y,u]:[u,y,road(x+u)-z+s*1.53]
      }
      for(let i=0;i<=count;i++){
        const h=i===0||i===count?.93:.72
        b.stick(0x732d24,point(i,-.28),point(i,h),.105)
        b.stick(light,point(i,h-.14),point(i,h-.049),.118)
        b.shape(ball,copper,point(i,h),[.145,.166,.145])
        if(i<count)b.curve(0xd68c4b,[point(i,h-.17),point(i+.5,.38),point(i+1,i+1===count?.76:.55)],.044)
      }
    }
    b.finish()
  }
  function rampart(root,x,z,side,tint){
    const b=drawing(root,x,0,z)
    b.shape(quad,0x525762,[side*1,.92,0],[2,1.84,.87])
    for(const i of [0,1]){
      const at=[side*i*1.88,0,0]
      b.lathe(0x787574,[[.57,0],[.58,.21],[.4,1.82],[.53,2],[.53,2.18],[0,2.2]],at,[1,1,1],[0,0,0],10)
      b.lathe(0x20424b,[[0,2.17],[.69,2.19],[.3,2.45],[0,2.96]],at)
    }
    b.shape(quad,0x234653,[side*.94,1.99,0],[1.52,.24,1.12])
    b.shape(quad,tint,[side*.94,1.26,.49],[.74,1.5,.045])
    b.shape(quad,light,[side*.94,1.3,.53],[.36,.36,.06],[0,0,.785])
    b.finish()
  }
  // One silhouette for each of the two banks' three landscapes.
  function shrine(root,x,z,id){
    cast(root,x,z,1.63,.89)
    const b=drawing(root,x,0,z),col=[teal,copper,0x554c81,0x22565f,0x985033,0x38446e][id]
    b.lathe(col,[[1.21,0],[1,.37],[.53,.59],[.46,1.18],[.7,1.24],[.74,1.46],[0,1.46]])
    if(id===0||id===3){
      // A stone boat in the trees, filled with eggs or a lost sail.
      b.shape(ball,col,[0,1.56,0],[1.87,.47,.63],[0,-.12,.09])
      if(!id)for(const j of [-1,0,1])b.shape(ball,j?ivory:light,[j*.65,2.03+j*.07,0],[.33,j?.48:.63,.34],[0,0,j*-.24])
      else {
        b.stick(black,[-.4,1.6,0],[-.3,4.34,0],.073)
        b.stick(ivory,[.42,2.16,0],[-.3,4.04,0],.79,true)
      }
    }else if(id===1||id===4){
      // The sun kiln and its drowned counterpart.
      for(const s of [-1,1])b.curve(col,[[0,1.16,0],[s*.99,1.8,0],[s*1.29,2.95,0],[s*.88,3.8,0]],.16)
      b.shape(ball,id===1?0xff8a28:ivory,[0,2.6,0],[.78,.78,.37])
      b.shape(ball,col,[.19,2.63,.32],[.23,.48,.14])
      if(id===4)for(let i=-1;i<=1;i++)b.stick(light,[i*.37,2.16,0],[i*.37,1.43-Math.abs(i)*.4,0],.037)
    }else{
      for(let i=0;i<3;i++){
        const a=i*Math.PI/3+.31
        b.stick(i?col:light,[-1.54*Math.sin(a),2.78-1.54*Math.cos(a),0],[1.54*Math.sin(a),2.78+1.54*Math.cos(a),0],.16,true)
      }
      b.shape(ball,ivory,[0,2.78,.05],[.49,.49,.31])
      if(id===5)b.lathe(light,[[.48,3.12],[.67,3.78],[.49,3.53],[.45,3.12]],[0,0,0],[1,1,1],[0,0,0],6)
    }
    b.finish()
  }
  return {rails,kiln,rampart,shrine}
}

