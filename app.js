let productos = [];

async function cargarCatalogo() {
  try {
    const [resProds, resPrecios] = await Promise.all([
      fetch("data/products_singles_17.json"),
      fetch("data/price_guide_17.json")
    ]);

    const jsonProds = await resProds.json();
    const jsonPrecios = await resPrecios.json();

    const preciosMap = {};
    jsonPrecios.priceGuides.forEach(item => {
      preciosMap[item.idProduct] = {
        avg: item.avg,
        trend: item.trend,
        low: item.low,
        avgFoil: item["avg-foil"] // Extraemos el precio foil
      };
    });

    productos = jsonProds.products.map(p => {
      const infoPrecio = preciosMap[p.idProduct];
      // Una carta es foil si el valor existe y es mayor a 0
      const tieneFoil = infoPrecio && infoPrecio.avgFoil !== null && infoPrecio.avgFoil > 0;

      return {
        ...p,
        precioAvg: infoPrecio ? infoPrecio.avg : "N/A",
        precioTrend: infoPrecio ? infoPrecio.trend : "N/A",
        precioLow: infoPrecio ? infoPrecio.low : "N/A",
        precioFoil: tieneFoil ? infoPrecio.avgFoil : null,
        esFoil: tieneFoil
      };
    });

    pintarTabla(productos);
  } catch (error) {
    console.error("Error cargando los archivos:", error);
  }
}

function pintarTabla(lista) {
  const tbody = document.getElementById("tabla");
  tbody.innerHTML = "";

  lista.forEach(p => {
    const tr = document.createElement("tr");
    
    // Si la carta tiene versión foil, creamos el badge brillante
    const badgeFoil = p.esFoil 
      ? `<span class="badge-foil" title="Precio Foil: ${p.precioFoil} €">✨ FOIL</span>` 
      : `<span style="color: #ccc; font-size: 0.8rem;">No</span>`;

    tr.innerHTML = `
      <td>${p.idProduct}</td>
      <td>${p.name}</td>
      <td>${p.dateAdded}</td>
      <td class="precio-avg">${p.precioAvg} €</td>
      <td class="precio-trend">${p.precioTrend} €</td>
      <td class="precio-low">${p.precioLow} €</td>
      <td>${badgeFoil}</td>
    `;
    tbody.appendChild(tr);
  });
}

document.getElementById("search").addEventListener("input", e => {
  const texto = e.target.value.toLowerCase();
  const filtrados = productos.filter(p => p.name.toLowerCase().includes(texto));
  pintarTabla(filtrados);
});

cargarCatalogo();