async function buscarBandeiras() {
    const response = await fetch('/api/paises');
    const paises = await response.json();
    
    const grid = document.getElementById('flags-grid');

    paises.forEach(pais => {
        const card = document.createElement('div');
        card.className = 'flag-card';
        
        card.innerHTML = `
            <img src="${pais.flag_url}" alt="Bandeira de ${pais.name}">
            <p>${pais.name}</p>
        `;
        
        grid.appendChild(card);
    });
}

buscarBandeiras();