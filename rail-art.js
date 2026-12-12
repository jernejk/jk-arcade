// Original canvas stamps shared by the atlas, ride, workshop and souvenir press.
(() => {
  'use strict';
  const tau = Math.PI*2, ink='#131534', gold='#ffda83', lamp='#fff2ae', white='#ffeed6';
  const skies = [
    ['#111938','#24366d','#9b5aa0','#ff9079','#ffda85','#385781','#233560'],
    ['#12183b','#3c2e65','#b05268','#ff904d','#ffe279','#803e5e','#492754'],
    ['#0c1938','#1b4170','#487fc3','#84dce1','#ffe9b2','#3376a1','#20356b'],
    ['#19163f','#452e78','#ae65ad','#ffa4a5','#ffddb5','#844e93','#3e316d'],
  ];

  function pen(c) {
    function rect(x,y,w,h,colour,r=0) {
      c.fillStyle=colour;
      if (!r) c.fillRect(x,y,w,h);
      else { c.beginPath(); c.roundRect(x,y,w,h,r); c.fill(); }
    }
    function oval(x,y,w,h,colour,angle=0) {
      c.beginPath(); c.ellipse(x,y,w,h,angle,0,tau); c.fillStyle=colour; c.fill();
    }
    const dot = (x,y,r,col) => oval(x,y,r,r,col);
    function path(d,fill,stroke,width=1) {
      const p = new Path2D(d);
      if (fill) { c.fillStyle=fill; c.fill(p); }
      if (stroke) { c.lineWidth=width; c.strokeStyle=stroke; c.stroke(p); }
    }
    function line(x,y,X,Y,col,width=1) {
      c.strokeStyle=col; c.lineWidth=width; c.beginPath(); c.moveTo(x,y); c.lineTo(X,Y); c.stroke();
    }
    function at(x,y,scale,fn,rot=0) {
      c.save(); c.translate(x,y); c.rotate(rot); c.scale(scale,scale); fn(); c.restore();
    }
    function fade(top,bottom,...colours) {
      const g=c.createLinearGradient(0,top,0,bottom);
      colours.forEach((colour,i)=>g.addColorStop(i/(colours.length-1),colour));
      return g;
    }
    function glow(x,y,r,col) {
      const g=c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,col); g.addColorStop(1,'transparent');
      rect(x-r,y-r,r*2,r*2,g);
    }
    function star(x,y,r,col=lamp) {
      at(x,y,r/10,()=>path('M0 -12Q1 -2 9 0Q1 1 0 12Q-1 1 -9 0Q-1 -2 0 -12',col));
    }
    function type(t,x,y,size,colour,face='800 Rail',max=1000,align='center') {
      c.fillStyle=colour; c.textAlign=align; c.textBaseline='middle';
      c.font=face.replace(' ', ' '+size+'px ')+', system-ui, sans-serif';
      c.fillText(t,x,y,max);
    }
    function pine(x,y,h,f,light) {
      at(x,y,h/48,()=>{
        path('M0 -48L-8 -27L-4 -29L-13 -15L-7 -17L-17 -2L-2 -5V1H2V-5L17 -2L7 -17L13 -15L4 -29L8 -27Z',f);
        if (light) path('M0 -48L-8 -27L-4 -29L-13 -15L-7 -17L-17 -2L-4 -11L-2 -22L-5 -20L-1 -33Z',light);
      });
    }
    function house(x,y,s,wall,roof) {
      at(x,y,s,()=>{
        rect(-10,-17,22,17,wall);
        rect(6,-23,3,9,wall);
        path('M-14 -15L-4 -27H7L16 -15Z',roof);
        path('M-14 -15L-4 -27L6 -15H3V0H-10V-15Z',wall);
        path('M-14 -15L-4 -27L6 -15',null,gold,1.4);
        rect(-7,-12,5,6,lamp); rect(6,-12,3,6,gold); dot(-4,-19,1.7,lamp); rect(-7,-10,5,.9,wall);
        glow(-5,-10,11,'#ffb64b87');
      });
    }
    // The seven places are drawn at the same tide line. The atlas adds a cutaway shore.
    function island(i,x,y,scale,season=0,lights=0,atlas=false,t=0) {
      at(x,y,scale,()=>{
        const tint=Rail.islands[i].tint, green=['#267d72','#ac5544','#5d9abe','#a55777'][season];
        const leaves=['#75d599','#ffc565','#d8faff','#ffabbc'][season];
        if (atlas) {
          oval(0,11,100,22,'#08163270'); oval(0,8,94,19,'#79ebe8');
          oval(0,7,91,18,'#2676a2'); oval(0,5,88,16,'#16305b');
          path('M-82 -5L-70 10L-47 11L-36 17L8 19L22 15L47 16L78 7L80 -6Z','#744069');
          path('M-66 -5L-61 11L-48 9L-44 -3M-24 2L-28 16L-14 17L-11 4M32 2L27 16L38 14L48 0','#a25363');
        }
        path('M-86 1L-74 -11L-65 -11L-54 -19L-40 -16L-16 -30L16 -24L37 -26L62 -12L73 -12L86 1Q0 19 -86 1',ink);
        path('M-81 -2Q-55 -22 -38 -15L-21 -26L38 -23L78 -3Q23 10 -81 -2',green);
        for(let j=0;j<7;j++) {
          const p=[-66,-56,-43,34,47,56,68][j];
          pine(p,-6-(70-Math.abs(p))*.34,[21,36,25,30,49,27,19][j],j%2?'#153954':'#22536b',j%2?green:leaves);
        }
        switch(i) {
          case 0: // The revolving beacon
            at(2,-13,1,()=>{
              path('M-13 -80L-24 1H24L13 -80Z',white,ink,2.4);
              path('M-15 -68H15L18 -48H-18ZM-20 -32H20L23 -12H-23Z','#ed574b');
              path('M6 -80L10 1H24L13 -80Z','#68294869');
              rect(-6,-20,12,21,ink,5); rect(-5,-44,8,9,'#492f53',3);
              rect(-19,-82,38,7,ink,2); rect(-14,-103,28,21,ink,2); rect(-10,-100,20,16,lamp);
              path('M-19 -102L0 -117L19 -102Z','#f4774b',ink,2); line(0,-114,0,-126,ink,2); dot(0,-126,2.4,gold);
              for(const j of [-19,-13,-6,6,13,19]) rect(j-1,-89,2,9,ink);
              rect(-21,-91,42,2,ink); glow(0,-93,40,'#ffd36e');
              path('M-6 -97L-125 -113L-127 -81L-6 -90Z','#ffeb9c58'); dot(-3,-93,5,'#fffde8');
            });
            house(-28,-7,1.15,'#643651','#ec6f50');house(31,-6,.74,'#393058','#e96d54');
            break;
          case 1: // Fruit trees and strings of lights
            path('M-22 -10Q-5 -53 -14 -80L-36 -98L-10 -85L-2 -111L1 -79L33 -102L11 -66L7 -27L22 -11Z','#693b40',ink,3);
            for(let j=0;j<11;j++) {
              const a=j*2.4,r=34*Math.sqrt(j/11);
              const X=r*Math.cos(a),Y=-92+r*.84*Math.sin(a);
              dot(X,Y,24,'#174453'); dot(X-2,Y-6,22,green); oval(X-4,Y-16,17,10,leaves);
              dot(X-11,Y-12,3,lamp);dot(X+7,Y,4,gold);
            }
            path('M-56 -48Q4 -12 55 -60',null,gold,1.6);
            for(let j=0;j<9;j++) {const X=-48+j*12,Y=-33-X*X*.006-X*.1;glow(X,Y,11,'#e0ff5b');dot(X,Y,2.2,lamp);}
            house(-24,-6,1,'#914252','#df9952');house(19,-5,.8,'#413755',leaves);
            break;
          case 2: // Oyster amphitheatre
            for(let j=-4;j<=4;j++) at(0,-23,1,()=>{
              path('M-4 0Q-23 -84 0 -91Q25 -89 4 0Z',j%2?'#e088b2':'#ffd5c0','#ac568f',2);
              path('M0 0L-5 -81L3 -74Z','#ffefd766');
            },j*.215);
            oval(0,-29,60,23,'#834c81'); glow(0,-52,62,'#75feff');
            dot(0,-52,31,'#94c2f8');dot(-3,-56,27,'#fcf4ff');dot(-14,-67,8,'white');star(21,-72,12);
            path('M-64 -28Q0 13 64 -28Q0 30 -64 -28','#ffc3b9','#b55580',3);
            break;
          case 3: // Windmills and an airship
            for(const [X,Y,s] of [[32,-13,.6],[-16,-14,1]]) at(X,Y,s,()=>{
              path('M-12 -68L-22 0H22L12 -68Z',white,ink,2);
              path('M-21 -66L0 -87L21 -66Z','#de5947',ink,2);
              rect(-5,-18,10,18,ink,3);
              for(let j=0;j<4;j++) at(0,-67,1,()=>{
                path('M0 0V-49H10V-16H0','#f19b59',ink,2);
                rect(3,-45,5,22,lamp);
              },j*Math.PI/2+.52+t*.27);
              dot(0,-67,6,ink);dot(0,-67,3,gold);
            });
            at(46,-88+Math.sin(t)*3,.9,()=>{
              oval(0,-7,19,23,'#ff785a');oval(0,-7,11,23,lamp);oval(0,-7,5,23,'#ff785a');
              path('M-10 10L-5 25H5L10 10',null,ink,2); rect(-6,21,12,9,'#9d4e4b');
            });
            break;
          case 4: // Flower clock and cataracts
            for (let j=-3;j<=3;j++) {
              const a=j*.69;
              oval(49*Math.sin(a),-67-46*Math.cos(a),17,28,j%2?'#e6a2ec':'#ad79ce',a);
            }
            path('M-28 -10V-83L0 -121L28 -83V-10Z','#613969',ink,2);
            path('M-37 -83L0 -125L37 -83Z','#53499a',gold,2);
            dot(0,-65,26,gold);dot(0,-65,22,'#393560');
            path('M-12 -75L0 -65L13 -82',null,lamp,3);dot(0,-65,4,lamp);star(0,-96,6);
            for (const X of [-17,-4,9]) rect(X,-31,7,14,gold,3);
            for(const sign of [-1,1]) {
              const X=sign*42;
              path('M'+(X-6)+' -19l-6 29h26l-7 -29Z','#70dce8');line(X-4,-19,X-7,7,white,3);
              oval(X,10,17,4,white);
            }
            break;
          case 5: // Vermilion pagoda
            for(let j=0;j<3;j++) at(0,-10-j*28,1-j*.14,()=>{
              rect(-34,-30,68,30,'#af3b48');
              for(let k=-3;k<=3;k++) rect(k*9-2,-21,5,13,lamp,2);
              path('M-52 -32Q-27 -23 0 -54Q27 -23 52 -32L42 -20H-42Z','#253058',gold,2);
              for(const k of [-38,38]) {oval(k,-14,4,8,'#ff623d');dot(k,-13,3,gold);}
            });
            line(0,-102,0,-124,ink,2);star(0,-120,6);
            house(-44,-5,1,'#8a3b53','#f37154'); house(38,-7,.9,'#712d48','#ff734e');
            for(let j=0;j<8;j++) {
              const X=j%2?60:-66,Y=-39-j*11;
              glow(X,Y,16,'#ff774a');rect(X-5,Y-7,10,13,'#ff864b',3);rect(X-3,Y-5,6,7,gold);
            }
            break;
          case 6: // Observatory
            rect(-40,-56,80,46,'#5e4a81');
            dot(0,-61,40,'#a885d8');oval(0,-61,25,40,'#8170bc'); rect(-44,-65,88,8,'#472e60',3);
            for(let j=-2;j<=2;j++) rect(j*14-3,-44,7,20,lamp,4);
            at(5,-83,1,()=>{
              rect(-18,-8,41,16,'#473c73',4);rect(0,-11,50,22,'#2d5675',3);
              for(const X of [2,12,41,49]) rect(X,-13,5,26,'#f3b656');
              oval(54,0,4,13,'#8afeff');glow(57,0,17,'#a1fafb');
            },-.63);
            star(-43,-92,10);star(-25,-114,5);star(61,-117,8);
            break;
        }
        for(let j=0;j<lights;j++) {
          const X=(j-2.5)*15,Y=2-Math.abs(j-2.5)*1.35;
          rect(X-1,Y-10,2,11,ink);glow(X,Y-10,14,tint);dot(X,Y-10,3.2,lamp);
        }
      });
    }
    function portrait(i,x,y,s) {
      at(x,y,s,()=>{
        const fur=['#28385a','#f48043','#bc7154','#f9ddbb','#b87752','#fbb768','#9467a1'][i];
        if (i===3) for(const k of [-1,1]) {
          oval(k*11,-20,7,20,fur,k*.15);oval(k*11,-20,3,14,'#ee9782',k*.15);
        }
        if ([1,5,6].includes(i)) {
          path('M-20 -3L-22 -28L-4 -16H4L22 -28L20 1Z',fur,ink,2);
          path('M-18 -12L-19 -23L-10 -16ZM18 -12L19 -23L10 -16Z','#a94a4a');
        }
        if ([2,4].includes(i)) for(const k of [-1,1]) {dot(k*16,-15,8,fur);dot(k*16,-15,5,'#693951');}
        oval(0,0,22,20,fur);
        for(const k of [-1,1]) {
          if (i===0 || i===6) oval(k*8,0,10,13,white);
          dot(k*9,-2,3.2,ink); dot(k*9-1,-3,1,white);oval(k*14,5,3.6,1.9,'#f48d7a');
        }
        if (i===0 || i===6) path('M-6 3Q0 -3 6 3L0 11Z','#ff873b','#c64b44',1);
        else {
          oval(0,8,10,6,white);oval(0,4,4,3,ink);path('M0 5V9Q-3 12 -6 9M0 9Q3 12 6 9',null,ink,1.2);
        }
        if (i===5 || i===2) for(const k of [-1,1]) {
          line(k*13,5,k*26,3,ink,1);line(k*13,7,k*26,11,ink,1);
        }
        if (i===0 || i===4) at(0,-18,1,()=>{
          rect(-18,-10,36,12,'#258897',6);rect(-20,-2,40,5,ink,2);rect(-15,-4,30,2,gold);star(0,-6,5);
        },i===0?.09:-.16);
        path('M-16 15Q0 20 16 15L15 21Q0 27 -16 21Z','#ef5349');path('M-8 20L-12 30L-3 28L-2 20Z','#ff8c5a');
      });
    }
    function parcel(x,y,s) {
      at(x,y,s,()=>{
        rect(-15,-9,30,26,'#bd3945',3); rect(-14,-10,23,24,'#fa624d',2);
        rect(-18,-12,36,8,'#ff9970',2);rect(-3,-12,6,29,lamp);
        path('M0 -12C-22 -11 -11 -28 0 -12C20 -12 11 -28 0 -12',null,gold,3.5);
      });
    }


    function carriage(x,y,s,car,guest,stamps,t) {
      at(x,y,s,()=>{
        const col=Rail.cars[car].colour;
        rect(-60,-57,120,45,ink,5);
        rect(-57,-54,114,39,col,4);
        rect(-56,-28,112,11,'#68194774');
        rect(-55,-21,110,2,gold);rect(-64,-57,128,4,ink,1);
        path('M-62 -57Q-60 -65 -50 -65H50Q60 -65 62 -57Z',ink);
        rect(-59,-61,118,2,col,1);rect(-61,-57,122,2,gold);
        for(let j=0;j<4;j++) {
          const X=-49+j*26;
          rect(X,-50,21,22,ink,5);
          rect(X+2,-48,17,18, j<stamps ? lamp : car===1 ? '#59dee2' : '#897499',4);
          if(j===2 && guest>=0) {
            rect(X+2,-48,17,18,gold,4); portrait(guest,X+10.5,-39,.35);
          } else if (j===1 && guest>=0) parcel(X+10,-38,.46);
          else {
            if (j<stamps) glow(X+10,-39,18,'#ffc459b0');
            if (car===1) {
              oval(X+11,-39,4,2.7,'#ff714b');line(X+6,-39,X+4,-37,white,2);
            } else if (car===4) {
              rect(X+4,-42,13,9,ink,3);dot(X+8,-38,1.3,lamp);dot(X+13,-38,1.3,lamp);
            } else {rect(X+9.5,-49,2,20,ink);rect(X+1,-44,19,2,ink);}
          }
        }
        if(car===2) for(let j=-2;j<3;j++) at(j*21,-66,.72,()=>path('M-12 -4L-7 -10H7L12 -4L0 6Z',col,ink,1.7));
        if(car===3) for(const k of [-1,1]) at(k*27,-62,.6,()=>path('M-8 0Q-14 -10 -35 -18Q-30 1 0 3',white,ink,2));
        if(car===4) for(let j=-1;j<=1;j++) {dot(j*28,-62,9,ink);dot(j*28,-62,6,col);dot(j*28,-62,3,gold);}
        if(car===5) {dot(0,-64,11,lamp);dot(4,-67,9,ink);}
        if(car===6) {glow(0,-67,29,'#ffd25a');for(let j=-2;j<=2;j++) star(j*22,-67,8-Math.abs(j)*2);}
        if(car===7) path('M-20 -61Q-23 -71 -39 -78Q-24 -81 -17 -75Q-15 -86 -4 -87Q-4 -75 -14 -61',col,ink,2);
        rect(-62,-16,124,4,ink);
        for(const a of [-47,-29,29,47]) wheel(a,-7,7,t);
      });
    }
    function wheel(x,y,r,t) {
      dot(x,y,r+1,ink); dot(x,y,r-1,gold); dot(x,y,r-2.7,'#2b3554');
      for(let k=0;k<6;k++) {
        const a=t*4+tau*k/6;
        line(x,y,x+Math.cos(a)*(r-2),y+Math.sin(a)*(r-2),'#e46a4b',1.4);
      }
      dot(x,y,r*.27,gold);
    }
    // Driver's cab, boiler, brass bands, link rod and moving pistons.
    function engine(x,y,s,t=0,lit=true) {
      at(x,y,s,()=>{
        const body=fade(-42,-14,'#82ffdb','#1caa9b','#086376','#1c3256');
        if(lit) {
          const beam=c.createLinearGradient(-3,0,100,0);
          beam.addColorStop(0,'#ffeb9cad');beam.addColorStop(1,'#ffeec000');
          path('M-2 -34L101 -59L101 0L-2 -26Z',beam);
        }
        rect(-98,-60,42,46,ink,3);rect(-95,-56,36,40,'#cd433f',3);
        rect(-92,-53,27,24,ink,4);rect(-90,-51,23,20,fade(-51,-31,gold,'#ff985b'),3);
        rect(-81,-53,3,24,ink);rect(-91,-47,25,2,ink);
        rect(-104,-64,53,6,ink,2);rect(-103,-65,51,3,'#ff9a56',2);
        path('M-100 -65Q-94 -72 -55 -65',ink);
        rect(-91,-26,27,6,ink,3);rect(-89,-24,23,2,lamp);
        dot(-46,-44,8,ink);dot(-46,-44,6,gold);rect(-53,-45,14,8,'#e6923c');
        path('M-31 -42V-50L-35 -57V-62H-11V-57L-15 -50V-42Z',ink);
        rect(-35,-62,24,3,gold);rect(-31,-51,16,2,'#ff8755');
        rect(-61,-44,59,30,ink,5);rect(-60,-41,53,24,body,3);
        for(const a of [-58,-38,-16]) {rect(a,-44,4,29,'#ee9a4f');rect(a,-42,2,26,gold);}
        rect(-98,-18,101,7,ink);rect(-97,-18,100,4,'#ff7955');
        dot(-4,-31,8,ink);dot(-3,-31,5,lamp);
        if(lit) glow(0,-31,28,'#ffdd74');
        path('M-7 -13H2L12 -1H-4Z','#e2533e',ink,1.6);
        for(const a of [-1,3,7]) line(a-5,-11,a,-2,gold,1);
        for(const a of [-85,-60,-35,-13]) wheel(a,a===-13?-8:-12,a===-13?8:12,t);
        const dx=Math.cos(t*4)*5,dy=Math.sin(t*4)*5;
        rect(-87+dx,-13+dy,54,3,white,1);
        for(const a of [-85,-60,-35]) dot(a+dx,-12+dy,2.5,'#df673d');
      });
    }
    function train(w,h,info,t,u=0) {
      const y=h*.853,s=Math.min(w*.00267,h*.00302);
      const x=w*.711+Math.sin(t*.64)*w*.012+u*w*.11;
      for(let j=0;j<18;j++) {
        const v=(t*.32+j/18)%1, p=v*v;
        c.save();c.globalAlpha=(1-v)*.57;
        oval(x-(23+v*178)*s,y-(66+Math.sin(v*1.77)*21+p*21+Math.sin(v*32)*2)*s,(4+19*v)*s,(4+10*v)*s,white);
        c.restore();
      }
      rect(x-121*s,y-17*s,32*s,5*s,ink);
      carriage(x-171*s,y,s,info.car,info.island,info.stamps,t);
      engine(x,y,s,t);
    }
    function sky(w,h,info) {
      const {season,island:i,lights}=info;
      const colours=skies[season], sea=h*.663;
      const rnd=Rail.random(811+i*3527+season);
      rect(0,0,w,h,fade(0,sea,...colours.slice(0,5)));
      for(let j=0;j<180;j++) {
        const X=rnd(w),Y=rnd(sea*.8),r=.23+rnd(14)/12;
        if(j%15===0) star(X,Y,r*3.3);
        else dot(X,Y,r, j%4 ? '#fff3d183':'#94e7e3d9');
      }
      const mx=w*.195,my=h*.413,mr=Math.min(w*.078,h*.094);
      glow(mx,my,mr*2.85,'#ffb989b0');
      for(let j=1;j<4;j++) dot(mx,my,mr*(1+j*.19),'#ffc98524');
      dot(mx,my,mr,fade(my-mr,my+mr,'#ffffdd','#ffd88a'));
      // Wisps, high ridges, the pinpricks of a seaside town.
      for(let j=0;j<16;j++) {
        const X=rnd(w),Y=h*(.34+rnd(29)*.01);
        for(let k=0;k<5;k++) oval(X+rnd(w*.08),Y+rnd(h*.013),w*(.02+rnd(10)*.009),h*(.002+rnd(4)*.0015),'#ffdcbd38');
      }
      for(let j=0;j<3;j++) {
        const base=h*(.53+j*.051);
        c.fillStyle=[colours[2]+'be',colours[1]+'bc','#262650'][j];
        c.beginPath();c.moveTo(0,sea);
        for(let k=0;k<=100;k++) {
          const X=k/100;
          const rise=(.055*Math.sin(10*X+j*.51)+.029*Math.sin(19*X+j*.6)+.027*Math.cos(42*X-j*2)+rnd(20)/1250);
          c.lineTo(X*w,Math.min(sea,base-h*rise));
        }
        c.lineTo(w,sea);c.fill();
      }
      for(let j=0;j<54;j++) {
        const X=rnd(w);
        if (X<w*.14 || X>w*.38) house(X,sea,rnd(8)*.0012*h/10+h*.0002,'#29214f','#59315d');
      }
      rect(0,sea,w,h-sea,fade(sea,h,colours[5],colours[6],'#0a1738'));
      for(let j=0;j<185;j++) {
        const X=rnd(w),Y=sea+rnd(h-sea);
        rect(X,Y,1+rnd(w*.047),1+Math.floor(rnd(2)*h/610),Math.abs(X-mx)<w*.082?'#ffc58488':'#84d4f049');
      }
      const scale=Math.min(w*.00178,h*.00254);
      island(i,w*.774,sea,scale,season,lights);
      for(let j=0;j<19;j++) {
        const Y=sea+2+rnd(h*.08);
        rect(w*(.651+rnd(24)/100),Y,3+rnd(24),1.4,j%3?'#83d1ec65':'#ffe173a1');
      }
      // Arched stone viaduct, safety rail, rivets and deep foreground.
      const track=h*.853,span=Math.min(h*.235,w*.178),beam=Math.max(3,h*.011);
      for(let X=-span*.47;X<w;X+=span) {
        const arch=h*.155;
        c.fillStyle=ink;c.beginPath();c.moveTo(X,track);c.lineTo(X+span,track);
        c.lineTo(X+span,h);c.lineTo(X+span*.91,h);
        c.bezierCurveTo(X+span*.91,track+arch*.04,X+span*.09,track+arch*.04,X+span*.09,h);
        c.lineTo(X,h);c.closePath();c.fill();
        rect(X-span*.12,track+beam*1.46,span*.24,h*.023,'#4b3c65');
        rect(X-span*.084,track+beam*3.5,span*.05,arch,'#312b53');
        rect(X,track,span-2,beam*.4,'#ffc781');
      }
      for(let j=0;j<22;j++) {
        const X=(j%2?1-rnd(14)/100:rnd(10)/100)*w;
        pine(X,h+3,h*(.09+rnd(22)*.01),'#0d1833');
      }
      for (let j=0;j<8;j++) {
        const X=rnd(w*.29)+w*.285,Y=h*(.364+rnd(12)/100);
        path('M'+X+' '+Y+'q5 -2 7 3q1 -4 6 -5',null,'#28254f',1.7);
      }
    }
    function whale(x,y,s,t=0) {
      at(x,y,s,()=>{
        glow(0,7,114,'#3dd6ff5e');
        at(-75,7,1,()=>{
          path('M12 -2Q-11 -13 -16 -29Q-45 -61 -70 -46Q-59 -23 -37 -22Q-65 -27 -86 -5Q-62 6 -38 -7Q-15 17 5 20Z','#37afb8','#9bffe5',1.3);
          path('M-67 -45Q-43 -39 -31 -23Q-46 -36 -67 -45M-73 -7Q-54 -20 -35 -15L-61 -11Z',lamp);
        },Math.sin(t*2.8)*.23);
        path('M-91 3Q-56 11 -17 -20C32 -55 110 -43 106 2Q98 49 24 46Q-25 45 -91 14Z',fade(-35,47,'#293f9b','#228ab0','#63d6d2'),'#b7fff7',2);
        path('M-77 12Q-13 35 16 28Q57 18 105 2Q89 47 21 46Q-29 41 -77 12','#b9f4e9');
        for(let j=0;j<5;j++) path('M'+(61+j*8)+' '+(17-j*2)+'q-4 13 -22 25',null,'#47b1b5',1.2);
        dot(67,-4,6,ink);dot(69,-6,2,white);oval(54,4,7,2.5,'#ffc7ac');
        path('M25 15Q-7 67 -47 45Q-22 40 -9 13',fade(10,50,'#2985b3','#53d8cb'),'#9bffe5',1.5);
        path('M-50 6L-23 -7L-6 1L12 -16L33 -20L44 -9',null,'#88eeec',1.5);
        for (const [X,Y,r] of [[-50,6,3],[-23,-7,5],[-6,1,3],[12,-16,6],[33,-20,3],[44,-9,5]]) star(X,Y,r);
        const rnd=Rail.random(742);
        for(let j=0;j<28;j++) dot(rnd(100)-18,rnd(21)-20,rnd(6)*.24+.3,'#e2ffe7b4');
        for(let j=0;j<16;j++) {
          const p=(j/16+t*.4)%1;
          star(-72-p*124,26*Math.sin(j*2.4)-p*24,4*(1-p),gold);
        }
      },-.12+Math.sin(t*1.65)*.09);
    }
    function life(w,h,info,t,ride=0) {
      for(let j=0;j<13;j++) {
        const X=w*(.18+Math.sin(j*2.32+t*.55)*.058);
        rect(X,h*(.666+j*.012),6+Math.sin(t*2+j)*5,1.4,'#ffe195b0');
      }
      if(info.island===0) {
        const s=Math.min(w*.00178,h*.00254), X=w*.774,Y=h*.663-106*s;
        glow(X,Y,28*s*(1+.24*Math.sin(2*t)),'#ffea7bb5');
      }
      if(info.stamps>=3 || ride) for(let j=0;j<(info.stamps===4?3:1);j++) {
        const p=((t/2.6+j*.34+.38)%1),X=w*[.47,.71,.28][j],Y=h*[.43,.26,.37][j];
        c.save();c.globalAlpha=Math.sin(p*Math.PI);
        for(let k=0;k<21;k++) {
          const a=k*tau/21, r=Math.min(w,h)*.147*Math.sqrt(p)*(k%2?.64:1);
          dot(X+Math.cos(a)*r,Y+Math.sin(a)*r+18*p*p,1.75,['#ffdd83','#a3fff8','#ffb1cf'][j]);
        }
        c.restore();
      }
      train(w,h,info,t,ride);
      const rnd=Rail.random(351);
      for(let j=0;j<38;j++) {
        const phase=(rnd(100)/100+t*(.044+rnd(20)/480))%1, season=info.season;
        const X=rnd(w)+Math.sin(t*.76+j)*w*.02,Y=h*(season?phase:1-phase*.68);
        const r=.84+rnd(14)*.125;
        c.save();c.globalAlpha=Math.sin(phase*Math.PI)*.87;
        if (!season) {glow(X,Y,r*4,'#ffbe5680');dot(X,Y,r*.65,gold);}
        else if(season===2) dot(X,Y,r,white);
        else oval(X,Y,r*1.7,r*.73,season===1?'#ffc264':'#ffbbcf',t+j);
        c.restore();
      }
    }
    return {rect,oval,dot,path,line,at,fade,glow,star,type,pine,house,island,portrait,parcel,
      carriage,engine,wheel,sky,life,train,whale};
  }
  window.RailArt = {pen,ink,gold,lamp,white,skies};
})();
