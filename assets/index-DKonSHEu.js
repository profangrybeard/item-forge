(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var e={type:`object`,properties:{name:{type:`string`},rarity:{type:`string`,enum:[`common`,`rare`,`legendary`]},description:{type:`string`}},required:[`name`,`rarity`,`description`]};document.querySelector(`#app`).innerHTML=`
  <h1>Item Forge</h1>
  <p>
    <select id="model">
      <option>granite4.1:3b</option>
      <option>gemma4:e4b</option>
    </select>
    <button id="go">Make an item</button>
  </p>
  <pre id="out">Press the button.</pre>
`;var t=document.querySelector(`#out`);document.querySelector(`#go`).addEventListener(`click`,async()=>{let n=document.querySelector(`#model`).value;t.textContent=`Asking `+n+`...`;let r=performance.now(),i;try{i=await fetch(`http://localhost:11434/api/chat`,{method:`POST`,signal:AbortSignal.timeout(3e4),body:JSON.stringify({model:n,messages:[{role:`user`,content:`Invent one item for a fantasy game. Reply as JSON with name, rarity and description.`}],stream:!1,think:!1,format:e})})}catch(e){t.textContent=`Can't reach the model: `+(e.name===`TimeoutError`?`no answer in 30 seconds`:`Ollama is not running, or the browser blocked the request. Check the console (F12).`);return}if(!i.ok){t.textContent=`Ollama said no: `+i.status+` `+await i.text();return}let a=await i.json(),o;try{o=JSON.parse(a.message.content)}catch{t.textContent=`Not JSON: `+a.message.content;return}let s=typeof o.name==`string`&&e.properties.rarity.enum.includes(o.rarity)&&typeof o.description==`string`,c=((performance.now()-r)/1e3).toFixed(1);t.textContent=(s?`PASS`:`FAIL`)+` in `+c+` s

`+o.name+` (`+o.rarity+`)
`+o.description}),document.querySelector(`#out`).style.whiteSpace=`pre-wrap`;