// Merapikan alamat di situs yang sudah terbit: /index.html jadi /, /simulator.html jadi /simulator.
// Hanya aktif di github.io, karena di komputer sendiri berkas harus dibuka dengan nama lengkapnya.
if(location.hostname.endsWith(".github.io")){
 const rapi=u=>u.replace(/(^|\/)index\.html(?=[?#]|$)/,"$1").replace(/\.html(?=[?#]|$)/,"");
 const kini=location.pathname+location.search+location.hash,baru=rapi(location.pathname)+location.search+location.hash;
 if(baru!==kini)history.replaceState(history.state,"",baru);
 addEventListener("DOMContentLoaded",()=>{for(const a of document.querySelectorAll('a[href*=".html"]')){const h=a.getAttribute("href");if(!/^[a-z]+:/i.test(h))a.setAttribute("href",rapi(h)||"./")}});
}
