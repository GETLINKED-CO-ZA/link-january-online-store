// The footer for every page. Change a web address here and it changes everywhere.
(()=>{
const places=[
 ['LINK F.L.A.M','https://flam.getlinked.co.za','flam'],
 // later: https://linkage.getlinked.co.za
 ['The Linkage Magazine','https://www.getlinked.co.za/the-linkage-magazine','linkage'],
 // later: https://gfp.getlinked.co.za
 ['Project Green Fever','https://www.getlinked.co.za/project-green-fever','gfp']];
const links=[['LINK main website','https://www.getlinked.co.za'],['Catalogue','/'],['Contact us','/contact'],['Terms and conditions','/terms'],['Privacy Policy','/privacy']];
document.body.insertAdjacentHTML('beforeend',`<footer class="foot"><h2>Places to visit</h2><div class="places">${places.map(([n,u,i])=>`<a href="${u}"><img src="/assets/logo-${i}.png" alt="">${n}</a>`).join('')}</div><nav aria-label="Footer">${links.map(([n,u])=>`<a href="${u}">${n}</a>`).join('')}</nav><p>GET LINK (PTY) LTD, 2025/963346/07<br>office@getlinked.co.za, +27 74 571 8332</p></footer>`);
})();
