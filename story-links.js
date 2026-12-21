(()=>{
 const gallery='projects.story.html#projects'
 document.querySelector('portfolio-menu')?.shadowRoot?.getElementById('portfolio')?.setAttribute('href',gallery)
 document.querySelector('#intro')?.shadowRoot?.querySelector('portfolio-back')?.shadowRoot?.querySelector('a')?.setAttribute('href',gallery)
})()
