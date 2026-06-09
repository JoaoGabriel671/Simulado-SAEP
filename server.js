const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const app = express();

app.use(cors());

app.use(express.json());

const conexao = mysql.createConnection({

    host: "localhost",
    user: "root",
    password: "User-12910",
    database: "saep_db"

});

conexao.connect((erro) => {

    if(erro){

        console.log("Erro ao conectar no banco");
        return;

    }

    console.log("MySQL conectado!");

});

app.get("/produtos", (req, res) => {

    const sql = "SELECT * FROM produtos";

    conexao.query(sql, (erro, resultado) => {

        if(erro){

            res.status(500).json(erro);
            return;

        }

        res.json(resultado);

    });

});

app.get("/produtos/:id", (req, res) => {

    const { id } = req.params;

    const sql =
    "SELECT * FROM produtos WHERE id = ?";

    conexao.query(sql, [id], (erro, resultado) => {

        if(erro){

            res.status(500).json(erro);
            return;

        }

        res.json(resultado[0]);

    });

});

app.post("/produtos", (req, res) => {

    const {
nome,
categoria,
modelo,
tamanho,
quantidade,
estoquemin,
data_cadastro

    } = req.body;

    const sql = `

    INSERT INTO produtos
    (
nome,
categoria,
modelo,
tamanho,
quantidade,
estoquemin,
data_cadastro
    )

    VALUES (?, ?, ?, ?, ?, ?, ?)

    `;

    conexao.query(

        sql,

        [
nome,
categoria,
modelo,
tamanho,
quantidade,
estoquemin,
data_cadastro
        ],

        (erro, resultado) => {

            if(erro){

                console.log(erro);

                res.status(500).json(erro);

                return;

            }

            res.json({
                mensagem:"Produto salvo!"
            });

        }

    );

});

app.put("/produtos/:id", (req, res) => {

    const { id } = req.params;

    const {
nome,
categoria,
modelo,
tamanho,
quantidade,
estoquemin,
data_cadastro

    } = req.body;

    const sql = `

    UPDATE produtos SET

        nome = ?,
        categoria = ?,
        modelo = ?,
        tamanho = ?,
        quantidade = ?,
        estoquemin = ?,
        data_cadastro = ?

    WHERE id = ?

    `;

    conexao.query(

        sql,

        [
            nome,
            categoria,
            modelo,
            tamanho,
            quantidade,
            estoquemin,
            data_cadastro,
            id
        ],

        (erro, resultado) => {

            if(erro){

                res.status(500).json(erro);
                return;

            }

            res.json({
                mensagem:"Produto atualizado!",
                resultado
            });

        }

    );

});

app.delete("/produtos/:id", (req, res) => {

    const { id } = req.params;

    const sql =
    "DELETE FROM produtos WHERE id = ?";

    conexao.query(sql, [id], (erro, resultado) => {

        if(erro){

            console.log(erro);

            res.status(500).json(erro);

            return;

        }

        res.json({
            mensagem:"Produto excluído!"
        });

    });

});

app.post("/login", (req, res) => {
    const { email, senha } = req.body;
    if(!email || !senha){
        res.status(400).json({
            mensagem:"Preencha os campos"
        });
        return;
    }

    const sql = `
    SELECT * FROM usuario
    WHERE email = ?
    AND senha = ?
    `;

    conexao.query(
sql,
[email, senha],

    (erro, resultado) => {
            if(erro){
                res.status(500).json(erro);
                console.error("ERRO NO BANCO DE DADOS:", erro);


                res.status(500).json({
                    mensagem: "Erro no servidor ao consultar o banco de dados."
                });
                return;
            }

            if(resultado.length === 0){
                res.status(401).json({
                    mensagem:
                    "Email ou senha inválidos"
                });
                return;
            }
            res.json({
                mensagem:
                "Login realizado com sucesso",
                usuario:
                resultado[0].email
            });
        }
    );
});

// ROTA PARA LISTAR PRODUTOS
app.get("/produtos", (req, res) => {
    
    // Comando SQL para buscar todos os produtos
    const sql = "SELECT * FROM produtos"; 

    conexao.query(sql, (erro, resultados) => {
        if(erro){
            console.error("ERRO AO BUSCAR PRODUTOS:", erro);
            res.status(500).json({ 
                mensagem: "Erro no servidor ao buscar produtos." 
            });
            return;
        }
        
        // Devolve a lista de produtos em formato JSON para o seu frontend
        res.json(resultados);
    });
});

app.post("/movimentacao", (req, res) => {

    const {

        produto_id,
        tipo,
        quantidade,
        data_movimentacao

    } = req.body;

    const buscarProduto =

    "SELECT * FROM produtos WHERE id = ?";

    conexao.query(
        buscarProduto,
        [produto_id],
        (erro, resultado) => {
            if(erro){
                res.status(500).json(erro);
                return;
            }
            const produto = resultado[0];
            let novaQuantidade =
            produto.quantidade;
            if(tipo == "entrada"){
                novaQuantidade += Number(quantidade);
            }
            else{
                if(quantidade > produto.quantidade){
                    res.status(400).json({
                        mensagem:"Estoque insuficiente"
                    });
                    return;
                }
                novaQuantidade -= Number(quantidade);
            }
            const atualizar =
            "UPDATE produtos SET quantidade = ? WHERE id = ?";
            conexao.query(
                atualizar,
                [novaQuantidade, produto_id],
                (erro2) => {
                    if(erro2){
                        res.status(500).json(erro2);
                        return;
                    }
                    const salvarMov = `

                    INSERT INTO movimentacao
                    (
                        produto_id,
                        tipo,
                        quantidade,
                        data_movimentacao
                    )

                    VALUES (?, ?, ?, ?)

                    `;
                    conexao.query(
                        salvarMov,
                        [
                            produto_id,
                            tipo,
                            quantidade,
                            data_movimentacao
                        ],
                        (erro3) => {
                            if(erro3){
                                res.status(500).json(erro3);
                                return;
                            }
                            res.json({
                                mensagem:
                                "Movimentação salva!"
                            });
                        }
                    );
                }
            );
        }
    );
});

app.listen(3000, () => {

    console.log("Servidor rodando!");
    console.log("http://localhost:3000");

});