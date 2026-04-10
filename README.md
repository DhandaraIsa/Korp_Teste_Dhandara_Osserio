📄 README.md

# 🧾 Sistema de Emissão de Notas Fiscais

Aplicação web desenvolvida com **Angular + ASP.NET Core (C#)** seguindo uma arquitetura baseada em **microsserviços**, com persistência em **MySQL**.

O sistema permite o cadastro de produtos, criação de notas fiscais, controle de estoque e integração entre serviços.

---

## 🚀 Tecnologias utilizadas

### Frontend

- Angular
- TypeScript
- RxJS
- HttpClient
- CSS (estilização própria)

### Backend

- ASP.NET Core (Minimal API)
- Entity Framework Core
- LINQ
- Pomelo.EntityFrameworkCore.MySql

### Banco de Dados

- MySQL (via Laragon)
- HeidiSQL (gerenciamento)

---

## 🏗️ Arquitetura

A aplicação foi dividida em dois microsserviços:

### 📦 1. Serviço de Estoque

Responsável por:

- Cadastro de produtos
- Controle de saldo
- Reserva/baixa de estoque

### 🧾 2. Serviço de Faturamento

Responsável por:

- Criação de notas fiscais
- Adição de itens
- Controle de status (ABERTA / FECHADA)
- Comunicação com o serviço de estoque

---

## 🔄 Comunicação entre serviços

A comunicação entre os microsserviços é feita via **HTTP (REST)**.

Exemplo:

- O serviço de faturamento chama o endpoint:

POST /api/products/reserve

no serviço de estoque para realizar a baixa dos produtos.

---

## 📊 Funcionalidades implementadas

### Produtos

- Cadastro de produtos
- Listagem de produtos
- Controle de saldo

### Notas fiscais

- Criação de nota fiscal
- Numeração sequencial
- Status inicial: **ABERTA**
- Adição de itens
- Impressão de nota (simulada)
- Alteração automática para **FECHADA**
- Impedimento de reprocessamento de notas fechadas

---

## ⚙️ Regras de negócio

- Apenas notas com status **ABERTA** podem ser processadas
- Ao imprimir a nota:
- o sistema realiza a baixa no estoque
- o status muda para **FECHADA**
- Não é permitido:
- criar produto sem código ou descrição
- inserir saldo negativo
- adicionar itens inválidos
- processar nota já fechada

---

## 🔁 Ciclos de vida do Angular

Foi utilizado principalmente:

### `ngOnInit()`

- Carregar lista de produtos
- Carregar lista de notas fiscais

---

## 🔗 Uso de RxJS

O RxJS foi utilizado através do `HttpClient`, que retorna **Observables**.

Exemplo:

```ts
this.http.get(...).subscribe({
next: (data) => { ... },
error: (err) => { ... }
});

Utilizado para:

consumo de APIs
tratamento de respostas assíncronas
tratamento de erros
📦 Gerenciamento de dependências
Frontend

Gerenciado via:

package.json
Backend (.NET)

Gerenciado via:

.csproj
🧠 Uso de LINQ (C#)

LINQ foi utilizado para:

consultas ao banco
validação de dados
geração de sequência de notas
manipulação de listas

Exemplos:

db.Products.Where(p => ids.Contains(p.Id))
db.Products.Any(p => p.Code == code)
db.Notas.Max(n => n.Numero)
⚠️ Tratamento de erros
Backend
Validação de campos obrigatórios
Validação de saldo
Tratamento de produtos inexistentes
Tratamento de falha entre microsserviços
Retornos HTTP adequados:
400 (BadRequest)
404 (NotFound)
409 (Conflict)
500 (Problem)
Frontend
Tratamento de erros via subscribe
Exibição de mensagens ao usuário
🧪 Simulação de falhas

Foi implementada uma simulação de erro no serviço de estoque para testar:

indisponibilidade de microsserviço
resiliência do faturamento
🗄️ Banco de dados
Tabelas principais
Produtos
Id
Code
Description
Balance
Notas Fiscais
Id
Numero
Status
Itens da Nota
Id
ProdutoId
Quantidade
▶️ Como executar o projeto
1. Subir o MySQL (Laragon)
2. Backend - Estoque
cd backend/estoque
dotnet run
3. Backend - Faturamento
cd backend/faturamento
dotnet run
4. Frontend
cd frontend
npm install
ng serve

Acesse:

http://localhost:4200
🌐 Endpoints principais
Estoque
GET /api/products
POST /api/products
POST /api/products/reserve
Faturamento
POST /api/notas
POST /api/notas/{id}/itens
POST /api/notas/{id}/fechar
GET /api/notas
📌 Considerações finais

O projeto atende aos requisitos propostos:

Uso de Angular
Persistência em banco de dados
Arquitetura com microsserviços
Comunicação entre serviços
Regras de negócio implementadas
Tratamento de erros

👩‍💻 Autora

Desenvolvido por Dhandara Osserio
```
#Korp_Teste_Dhandara_Osserio
