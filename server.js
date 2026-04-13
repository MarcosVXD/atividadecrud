const express = require("express");
const cors = require("cors");

const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));

const app = express();
app.use(cors()); 

const API_KEY = "48bfae7f";

app.get("/filmes", async (req, res) => {
    const nomeFilme = req.query.s;

    if (!nomeFilme) return res.json([]);

    try {
        console.log(`Buscando por: ${nomeFilme}`); 
        const urlBusca = `http://www.omdbapi.com/?s=${encodeURIComponent(nomeFilme)}&apikey=${API_KEY}`;
        
        const buscaLista = await fetch(urlBusca);
        const dadosLista = await buscaLista.json();

        if (dadosLista.Response === "False" || !dadosLista.Search) {
            return res.json([]);
        }

        
        const resultadosCompletos = await Promise.all(
            dadosLista.Search.slice(0, 8).map(async (item) => {
                const buscaDetalhe = await fetch(`http://www.omdbapi.com/?i=${item.imdbID}&apikey=${API_KEY}`);
                const detalhe = await buscaDetalhe.json();

                return {
                    titulo: detalhe.Title,
                    ano: detalhe.Year,
                    genero: detalhe.Genre,
                    criador: detalhe.Director,
                    duracao: detalhe.Runtime,
                    sinopse: detalhe.Plot,
                    poster: detalhe.Poster !== "N/A" ? detalhe.Poster : "https://via.placeholder.com/300x450"
                };
            })
        );

        res.json(resultadosCompletos);
    } catch (erro) {
        console.error("Erro no servidor:", erro);
        res.status(500).json({ erro: "Erro ao buscar na API" });
    }
});

app.listen(3000, () => console.log("✅ Servidor rodando em http://localhost:3000"));