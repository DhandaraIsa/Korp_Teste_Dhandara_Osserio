# Sistema de Emissão de Notas Fiscais

Projeto técnico desenvolvido para demonstrar a construção de uma aplicação de **emissão e gerenciamento de notas fiscais**, utilizando **Angular no frontend**, **ASP.NET Core com C# no backend** e **MySQL** para persistência dos dados.

A solução foi estruturada utilizando arquitetura de **microsserviços**, separando as responsabilidades de estoque e faturamento.

---

## 📌 Objetivo

O sistema permite realizar o cadastro de produtos, controlar o saldo disponível em estoque, criar notas fiscais com múltiplos itens e processar essas notas, realizando automaticamente a baixa dos produtos utilizados.

O projeto também contempla comunicação entre microsserviços, persistência real em banco de dados e tratamento de falhas.

---

## 🏗️ Arquitetura

A aplicação foi dividida em três partes principais:

```text
Frontend Angular
        │
        ├───────────────┐
        │               │
        ▼               ▼
Microsserviço       Microsserviço
de Estoque          de Faturamento
porta 5001          porta 5002
        │               │
        └───────┬───────┘
                ▼
              MySQL
```

### Microsserviço de Estoque

Responsável por:

- Cadastro de produtos
- Consulta de produtos
- Controle de saldo
- Exclusão de produtos
- Reserva/baixa de estoque
- Validação da disponibilidade dos produtos

Execução:

```text
http://localhost:5001
```

Endpoint principal:

```text
http://localhost:5001/api/products
```

### Microsserviço de Faturamento

Responsável por:

- Criação de notas fiscais
- Numeração sequencial
- Consulta das notas
- Inclusão de múltiplos produtos
- Processamento das notas
- Alteração do status de ABERTA para FECHADA
- Exclusão de notas abertas
- Comunicação com o serviço de estoque

Execução:

```text
http://localhost:5002
```

Endpoint principal:

```text
http://localhost:5002/api/notas
```

---

## ✨ Funcionalidades

### Cadastro de Produtos

Cada produto possui:

- Código
- Descrição
- Saldo disponível

O produto é armazenado no banco de dados e posteriormente pode ser utilizado em uma nota fiscal.

Também é possível excluir produtos cadastrados.

---

### Cadastro de Notas Fiscais

O sistema permite criar notas contendo um ou mais produtos.

Cada nota possui:

- Numeração sequencial
- Status
- Data de criação
- Produtos
- Quantidades

Toda nova nota é criada inicialmente com o status:

```text
ABERTA
```

A aplicação também valida a quantidade informada de acordo com o saldo disponível no estoque.

Caso a quantidade seja superior ao saldo, a criação da nota é bloqueada e o usuário recebe um aviso.

---

## 🧾 Processamento da Nota Fiscal

As notas abertas possuem a ação **Imprimir**.

Ao processar uma nota:

1. O botão apresenta o estado `Processando...`
2. O microsserviço de Faturamento solicita a baixa ao microsserviço de Estoque
3. O saldo dos produtos é atualizado
4. A nota passa de `ABERTA` para `FECHADA`
5. Uma nota fechada não pode ser processada novamente

Exemplo:

```text
Saldo inicial: 10 unidades

Quantidade utilizada na nota: 2

Saldo após processamento: 8 unidades
```

---

## 🔎 Detalhes das Notas

A aplicação possui a opção **Ver detalhes**, permitindo visualizar:

- Produtos da nota
- Quantidade de cada produto
- Quantidade total de itens
- Total de unidades
- Saldo atual do produto

---

## 🗑️ Exclusões

O sistema permite excluir:

### Produtos

Produtos cadastrados podem ser removidos através da tela de produtos.

### Notas fiscais

Somente notas com status:

```text
ABERTA
```

podem ser excluídas.

Notas fechadas são protegidas contra exclusão.

---

## ⚠️ Tratamento de Falhas

A comunicação entre os microsserviços possui tratamento de falhas.

Caso o serviço de Estoque esteja indisponível durante o processamento de uma nota, o serviço de Faturamento captura a falha e retorna uma resposta adequada.

Exemplo de retorno:

```text
503 Service Unavailable
```

O usuário recebe uma mensagem informando que o serviço de estoque está temporariamente indisponível.

Nesse cenário:

- A nota permanece ABERTA
- O estoque não é alterado
- Nenhuma operação parcial é concluída
- A operação pode ser realizada novamente após o serviço voltar

---

## 🛠️ Tecnologias Utilizadas

### Frontend

- Angular 21
- TypeScript
- HTML
- CSS
- Angular Forms
- Angular HttpClient
- RxJS

### Backend

- C#
- ASP.NET Core Web API
- Entity Framework Core
- LINQ
- IHttpClientFactory
- Pomelo.EntityFrameworkCore.MySql

### Banco de Dados

- MySQL

### Ferramentas utilizadas durante o desenvolvimento

- Visual Studio Code
- DBeaver
- Git
- GitHub
- npm
- NuGet

---

## 🎨 Interface

Não foi utilizada biblioteca visual externa como:

- Angular Material
- Bootstrap
- PrimeNG
- Tailwind CSS

A interface foi desenvolvida utilizando **HTML e CSS próprio**, incluindo:

- Menu lateral
- Cards
- Formulários
- Botões
- Indicadores de status
- Estados de carregamento
- Validações visuais
- Layout responsivo

---

## 🔄 RxJS

O projeto utiliza **RxJS** para operações assíncronas realizadas pelo frontend.

As requisições HTTP retornam `Observables`, tratados utilizando `subscribe`.

Também foi utilizado o operador:

```typescript
finalize()
```

para garantir a finalização dos estados de carregamento, independentemente de sucesso ou erro da operação.

Exemplo:

```typescript
this.invoiceSvc.print(n.id).pipe(
  finalize(() => {
    this.processingNoteId = null;
  })
).subscribe({
  next: () => {
    this.loadNotas();
    this.loadProducts();
  },
  error: (err) => {
    console.error(err);
  }
});
```

---

## 🔁 Ciclo de Vida do Angular

Na implementação atual, não foi necessário utilizar hooks específicos como `ngOnInit`.

O carregamento inicial dos dados ocorre durante a criação dos componentes, através dos serviços injetados no construtor.

Exemplo:

```typescript
constructor(
  private svc: ProductService,
  private cdr: ChangeDetectorRef
) {
  this.load();
}
```

---

## 🔍 Utilização de LINQ

LINQ é utilizado no backend para transformação de coleções e consultas realizadas através do Entity Framework Core.

Exemplo de transformação dos itens recebidos:

```csharp
invoice.Items = dto.Items
    .Select(i => new InvoiceItem
    {
        ProductId = i.ProductId,
        Quantity = i.Quantity
    })
    .ToList();
```

Também é utilizado nas consultas ao banco:

```csharp
var invoices = await _db.Invoices
    .Include(i => i.Items)
    .OrderBy(i => i.Id)
    .ToListAsync();
```

---

## 🚨 Tratamento de Erros no Backend

O backend utiliza códigos HTTP apropriados para representar diferentes situações.

Exemplos:

```text
400 Bad Request
Operação ou dados inválidos

404 Not Found
Registro não encontrado

409 Conflict
Conflito de regra de negócio ou persistência

503 Service Unavailable
Microsserviço temporariamente indisponível
```

Também são utilizados blocos `try/catch` para tratamento de exceções.

Exemplo:

```csharp
try
{
    await _db.SaveChangesAsync();
}
catch (DbUpdateException)
{
    return Conflict(new
    {
        message = "Conflito ao criar nota."
    });
}
```

---

## 📦 Gerenciamento de Dependências

### Angular

As dependências do frontend são gerenciadas pelo **npm** através dos arquivos:

```text
package.json
package-lock.json
```

### C#

As dependências dos microsserviços são gerenciadas pelo **NuGet** e declaradas nos arquivos:

```text
Estoque.csproj
Faturamento.csproj
```

Como o projeto foi implementado utilizando C#, o gerenciamento de dependências em Golang não se aplica.

---

## 🗄️ Persistência de Dados

Os dados são persistidos fisicamente em um banco de dados **MySQL**.

O acesso ao banco é realizado através do:

```text
Entity Framework Core
+
Pomelo.EntityFrameworkCore.MySql
```

Durante o desenvolvimento, o banco foi administrado utilizando o **DBeaver**.

---

## 📁 Estrutura Simplificada

```text
Korp_Teste_Dhandara_Osserio/
│
├── backend/
│   │
│   ├── estoque/
│   │   ├── Controllers/
│   │   ├── Data/
│   │   ├── Models/
│   │   ├── Migrations/
│   │   └── Program.cs
│   │
│   └── faturamento/
│       ├── Controllers/
│       ├── Data/
│       ├── Models/
│       ├── Services/
│       ├── Migrations/
│       └── Program.cs
│
├── src/
│   └── app/
│       ├── core/
│       ├── models/
│       ├── pages/
│       │   ├── products/
│       │   └── invoices/
│       └── services/
│
├── package.json
├── angular.json
└── README.md
```

---

# ▶️ Como executar

## Pré-requisitos

É necessário possuir instalado:

- Node.js
- npm
- .NET SDK
- MySQL

---

## 1. Banco de dados

Inicie o servidor MySQL e configure as connection strings dos microsserviços nos respectivos arquivos:

```text
backend/estoque/appsettings.json
backend/faturamento/appsettings.json
```

---

## 2. Microsserviço de Estoque

No terminal:

```bash
cd backend/estoque
dotnet run --urls http://localhost:5001
```

O serviço estará disponível em:

```text
http://localhost:5001
```

---

## 3. Microsserviço de Faturamento

Abra outro terminal:

```bash
cd backend/faturamento
dotnet run --urls http://localhost:5002
```

O serviço estará disponível em:

```text
http://localhost:5002
```

---

## 4. Frontend Angular

Na raiz do projeto:

```bash
npm install
ng serve --port 4200
```

Acesse:

```text
http://localhost:4200
```

---

## ✅ Fluxo Principal

```text
Cadastrar Produto
       ↓
Produto disponível no Estoque
       ↓
Criar Nota Fiscal
       ↓
Nota criada como ABERTA
       ↓
Adicionar produto e quantidade
       ↓
Processar / Imprimir Nota
       ↓
Faturamento comunica com Estoque
       ↓
Saldo do produto é reduzido
       ↓
Nota passa para FECHADA
```

---

## 🧪 Cenário de Falha

Para testar a comunicação entre microsserviços:

1. Crie uma nota e mantenha seu status como `ABERTA`
2. Interrompa o microsserviço de Estoque
3. Tente processar a nota
4. O sistema deverá informar que o serviço está indisponível
5. A nota deverá permanecer `ABERTA`
6. Inicie novamente o serviço de Estoque
7. Processe novamente a nota

Após a recuperação do serviço, a operação poderá ser concluída normalmente.

---

## 📌 Requisitos Opcionais

Os requisitos opcionais de:

- Inteligência Artificial
- Tratamento avançado de concorrência
- Idempotência formal

não fazem parte da implementação atual.

O projeto prioriza os requisitos obrigatórios propostos no desafio.

---

## 👩‍💻 Autora

Projeto desenvolvido por **Dhandara Osserio**.

Desenvolvido como projeto técnico para avaliação de conhecimentos em:

**Angular • C# • ASP.NET Core • Microsserviços • MySQL • Entity Framework Core • RxJS • LINQ**
