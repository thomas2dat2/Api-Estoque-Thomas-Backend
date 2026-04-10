const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '../data/produtos.json');


function lerProdutos() {
  const data = fs.readFileSync(filePath, 'utf-8');
  return JSON.parse(data);
}


function salvarProdutos(produtos) {
  fs.writeFileSync(filePath, JSON.stringify(produtos, null, 2));
}



router.get('/', (req, res) => {
  try {
    const produtos = lerProdutos();
    res.json(produtos);
  } catch {
    res.status(500).json({ erro: 'Erro ao ler produtos' });
  }
});



router.get('/:id', (req, res) => {
  try {
    const produtos = lerProdutos();
    const id = parseInt(req.params.id);

    const produto = produtos.find(p => p.id === id);

    if (!produto) {
      return res.status(404).json({ erro: 'Produto não encontrado' });
    }

    res.json(produto);
  } catch {
    res.status(500).json({ erro: 'Erro ao buscar produto' });
  }
});



router.post('/', (req, res) => {
  try {
    const { nome, descricao, preco, quantidade, categoria } = req.body;

    if (!nome || preco === undefined) {
      return res.status(400).json({ erro: 'Nome e preço são obrigatórios' });
    }

    if (typeof preco !== 'number' || preco <= 0) {
      return res.status(400).json({ erro: 'Preço deve ser maior que 0' });
    }

    if (quantidade !== undefined && (!Number.isInteger(quantidade) || quantidade < 0)) {
      return res.status(400).json({ erro: 'Quantidade deve ser inteiro >= 0' });
    }

    const produtos = lerProdutos();

    const novoProduto = {
      id: produtos.length > 0 ? produtos[produtos.length - 1].id + 1 : 1,
      nome,
      descricao: descricao || "",
      preco,
      quantidade: quantidade ?? 0,
      categoria: categoria || ""
    };

    produtos.push(novoProduto);
    salvarProdutos(produtos);

    res.status(201).json(novoProduto);
  } catch {
    res.status(500).json({ erro: 'Erro ao criar produto' });
  }
});



router.put('/:id', (req, res) => {
  try {
    const produtos = lerProdutos();
    const id = parseInt(req.params.id);

    const index = produtos.findIndex(p => p.id === id);

    if (index === -1) {
      return res.status(404).json({ erro: 'Produto não encontrado' });
    }

    const { nome, descricao, preco, quantidade, categoria } = req.body;

    if (preco !== undefined && (typeof preco !== 'number' || preco <= 0)) {
      return res.status(400).json({ erro: 'Preço inválido' });
    }

    if (quantidade !== undefined && (!Number.isInteger(quantidade) || quantidade < 0)) {
      return res.status(400).json({ erro: 'Quantidade inválida' });
    }

    const produtoAtual = produtos[index];

    produtos[index] = {
      ...produtoAtual,
      nome: nome ?? produtoAtual.nome,
      descricao: descricao ?? produtoAtual.descricao,
      preco: preco ?? produtoAtual.preco,
      quantidade: quantidade ?? produtoAtual.quantidade,
      categoria: categoria ?? produtoAtual.categoria
    };

    salvarProdutos(produtos);

    res.json(produtos[index]);
  } catch {
    res.status(500).json({ erro: 'Erro ao atualizar produto' });
  }
});



router.delete('/:id', (req, res) => {
  try {
    const produtos = lerProdutos();
    const id = parseInt(req.params.id);

    const index = produtos.findIndex(p => p.id === id);

    if (index === -1) {
      return res.status(404).json({ erro: 'Produto não encontrado' });
    }

    produtos.splice(index, 1);
    salvarProdutos(produtos);

    res.json({ mensagem: 'Produto removido com sucesso' });
  } catch {
    res.status(500).json({ erro: 'Erro ao deletar produto' });
  }
});

module.exports = router;