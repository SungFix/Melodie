/* Ícone da aba: as quatro barras do nome do jogo, dançando. O navegador não anima ícone sozinho, então os quadros são trocados aqui.
   Fica parado durante a partida, para não tirar desempenho, e para quem prefere menos movimento */
{const link=document.querySelector('link[rel=icon]');
if(link&&window.top===window){
  const Q=16,cores=['#ff8fb0','#86c5ff','#86e3ab','#ffc66d'],c=document.createElement('canvas'),g=c.getContext('2d'),quadros=[];c.width=c.height=64;
  for(let k=0;k<Q;k++){g.clearRect(0,0,64,64);cores.forEach((cor,i)=>{const f=k/Q*TAU,h=36+[13,20,17,12][i]*Math.sin(f*(i%2?2:1)+i*1.7)*.8+[-2,6,2,-4][i];g.fillStyle=cor;g.beginPath();g.roundRect(3+i*15.67,32-h/2,11,h,5.5);g.fill()});quadros.push(c.toDataURL('image/png'))}
  const parado=link.getAttribute('href');let k=0,quieto=false;
  setInterval(()=>{const q=CALMO||Jogo.modo==='joga';if(q){if(!quieto){quieto=true;link.type='image/svg+xml';link.href=parado}return}quieto=false;link.type='image/png';link.href=quadros[k=(k+1)%Q]},120)}}
