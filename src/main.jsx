import React,{useEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import './store.css';
gsap.registerPlugin(ScrollTrigger);

const moments=[
 {name:'The coloring book',category:'COVER STUDY',image:'cover.jpg',copy:'A waxy yellow cover, a border of crayon marks, and a book waiting in midair.',position:0},
 {name:'A little free fall',category:'MOTION STUDY',image:'fall.jpg',copy:'The camera follows the yellow book down toward an uneven pile of well-loved books.',position:.25},
 {name:'The wobbly stack',category:'LIBRARY STUDY',image:'stack.jpg',copy:'A crooked tower of spines catches the last book. A little sparkle hangs in the air.',position:.96}
];
function App(){
 const section=useRef(null),video=useRef(null),title=useRef(null),meter=useRef(null),trigger=useRef(null),dialog=useRef(null);
 const [selection,select]=useState(0),[menu,openMenu]=useState(false),[failure,failed]=useState(false);
 useEffect(()=>{
   const clip=video.current,heading=title.current;
   const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
   let desired=0,atEnd=false,visible=false;
   function reveal(value){
     if(visible===value)return;
     visible=value;heading.setAttribute('aria-hidden',String(!value));
     gsap.killTweensOf(heading);
     gsap.to(heading,{autoAlpha:value?1:0,y:value||reduced.matches?0:8,duration:reduced.matches?0:value?.46:.16,ease:'power2.out'});
   }
   function update(){
     if(!Number.isFinite(clip.duration))return;
     if(!clip.seeking && Math.abs(clip.currentTime-desired)>.008){clip.currentTime=desired;return;}
     reveal(atEnd && !clip.seeking && clip.readyState>=2 && Math.abs(clip.currentTime-desired)<=.008);
   }
   const playhead={fraction:0};
   function sample(){
     const fraction=playhead.fraction;
     meter.current.style.transform='scaleX('+fraction+')';
     if(!Number.isFinite(clip.duration))return;
     desired=fraction>=.99999?clip.duration-.02:Math.min(clip.duration-.02,Math.floor(fraction*clip.duration*24)/24);
     if(atEnd && fraction<.99999)atEnd=false;
     update();
   }
   let goal=0;
   const glide=gsap.quickTo(playhead,'fraction',{duration:.55,ease:'power3.out',onUpdate:()=>{atEnd=goal===1 && playhead.fraction>=.99999;sample()}});
   function sync(self){
     goal=Math.min(1,self.progress/.80);
     if(goal<1){atEnd=false;reveal(false)}
     if(reduced.matches){glide.tween.pause();playhead.fraction=goal===1?1:0;atEnd=goal===1;sample()}
     else{glide(goal);sample()}
   }
   const header=document.querySelector('header');
   const paintHeader=self=>header.classList.toggle('solid',self.scroll()>=self.start);
   const navTrigger=ScrollTrigger.create({trigger:'#shelf',start:'top bottom-=1',onUpdate:paintHeader,onRefresh:paintHeader});
   const st=ScrollTrigger.create({trigger:section.current,start:'top top',end:()=>'+='+(section.current.offsetHeight-section.current.firstElementChild.offsetHeight),onUpdate:sync,onRefresh:sync});
   trigger.current=st;
   const resync=()=>sync(st);
   clip.addEventListener('loadedmetadata',resync);clip.addEventListener('loadeddata',resync);clip.addEventListener('seeked',update);reduced.addEventListener('change',resync);
   resync();
   return ()=>{st.kill();navTrigger.kill();glide.tween.kill();clip.removeEventListener('loadedmetadata',resync);clip.removeEventListener('loadeddata',resync);clip.removeEventListener('seeked',update);reduced.removeEventListener('change',resync);gsap.killTweensOf(heading)};
 },[]);
 function jump(fraction){const t=trigger.current;if(t)window.scrollTo(0,Math.ceil(t.start+(t.end-t.start)*fraction));}
 const item=moments[selection];
 return <><header><button className="menubtn" aria-expanded={menu} onClick={()=>openMenu(!menu)}>☰ <span>Menu</span></button><a className="wordmark" href="#film">Little Library</a><a className="shelflink" href="#shelf">Bookshelf</a>{menu&&<nav>{[['Film','#film'],['Bookshelf','#shelf'],['About','#about'],['Top pick','#pick'],['ThreeStack','../../']].map(([n,url])=><a key={url} href={url} onClick={()=>openMenu(false)}>{n}</a>)}</nav>}</header>
 <main><section id="film" ref={section} aria-label="Scroll-controlled library film"><div className="stage"><video ref={video} src="story.mp4" poster="cover.jpg" preload="auto" muted playsInline onError={()=>failed(true)} aria-label="A coloring book falling onto a stack of books"/><h1 ref={title} aria-hidden="true">The Book<br/><em>Tumble!</em></h1><div className="filmcontrols"><span>{failure?'Film unavailable':'Scroll to turn the story'}</span><button onClick={()=>jump(.82)}>Skip to ending</button></div><i className="meter" ref={meter}/></div></section>
 <section id="shelf" className="shelf"><div className="sectiontitle"><h2>On the bookshelf</h2><span>Film collection</span></div><div className="grid">{moments.map((m,i)=><button className="card" key={m.name} onClick={()=>{select(i);dialog.current.showModal()}}><img src={m.image} alt=""/><small>{m.category}</small><strong>{m.name}</strong><span>Quick view</span></button>)}</div></section>
 <section id="about" className="about"><h2>About the library</h2><p>It starts with a yellow coloring book. Follow its tumble through the library, right down to the pile where it lands.</p></section>
 <section id="pick" className="pick"><img src="stack.jpg" alt="The coloring book resting on pastel book spines"/><div><small>TOP PICK</small><h2>The final stack</h2><button onClick={()=>jump(.82)}>Revisit the ending</button></div></section></main>
 <footer><a className="wordmark" href="#film">Little Library</a><a href="#shelf">Bookshelf</a><a href="#about">About</a><a href="../../">ThreeStack</a></footer>
 <dialog ref={dialog} onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}><button className="close" onClick={()=>dialog.current.close()}>Close</button><img src={item.image} alt={item.name}/><h2>{item.name}</h2><p>{item.copy}</p><button onClick={()=>{dialog.current.close();jump(item.position*.8)}}>See this moment</button></dialog></>;
}
createRoot(document.querySelector('#root')).render(<App/>);
