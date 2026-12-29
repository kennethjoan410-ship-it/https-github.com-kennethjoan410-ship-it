/* Del segundo del video al segundo de la animación, sin tirones (curva que nunca regresa). El mapa está en tiempos.json y el sonido usa el mismo. */
export async function crearRitmo(url){const {mapa:M,total}=await (await fetch(url)).json(),n=M.length,h=[],d=[],m=[];for(let i=0;i<n-1;i++){h[i]=M[i+1][0]-M[i][0];d[i]=(M[i+1][1]-M[i][1])/h[i];}
  for(let i=1;i<n-1;i++){const a=2*h[i]+h[i-1],b=h[i]+2*h[i-1];m[i]=(a+b)/(a/d[i-1]+b/d[i]);}m[0]=d[0];m[n-1]=d[n-2];
  const anim=(t)=>{if(t<=M[0][0])return M[0][1]+(t-M[0][0])*m[0];if(t>=M[n-1][0])return M[n-1][1]+(t-M[n-1][0])*m[n-1];let i=0;while(t>=M[i+1][0])i++;const u=(t-M[i][0])/h[i],u2=u*u,u3=u2*u;return (2*u3-3*u2+1)*M[i][1]+(u3-2*u2+u)*h[i]*m[i]+(-2*u3+3*u2)*M[i+1][1]+(u3-u2)*h[i]*m[i+1];};return {anim,total};}
