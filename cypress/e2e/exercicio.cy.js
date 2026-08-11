/// <reference types="cypress" />

describe('Testes da Funcionalidade Catálogo de Livros', () => {

     let token
     beforeEach(() => {
          cy.geraToken('admin@biblioteca.com', 'admin123').then(tkn => {
               token = tkn
          })
     });

     it('GET - Deve listar livros com filtros e paginação', () => {
          cy.api({
               method: 'GET',
               url: 'books',
               qs: {
                    category: 'Literatura Brasileira',
                    author: 'Machado de Assis',
                    limit: 10,
                    offset: 0
               }
          }).should((response) => {
               expect(response.status).to.equal(200);
               expect(response.body).to.have.property('pagination');
               expect(response.body.books).to.be.an('array');
          });
     });

     // Objetivo: Validar que é possível obter detalhes de um livro específico pelo ID
     // Verificar que todos os campos do livro são retornados corretamente
     it('GET - Deve obter detalhes de um livro específico', () => {
          cy.request({
               method: 'GET',
               url: 'books/15'
          }).then((response) => {
               expect(response.status).to.equal(200);
               expect(response.body.book.id).to.equal(15);
               expect(response.body.book).to.include.keys('title', 'author', 'description', 'category');
          });
     });

     // Objetivo: Validar que um novo livro é adicionado com sucesso ao catálogo
     // Verificar que apenas admin pode adicionar novos livros (validação de permissão)
     it('POST - Deve cadastrar um novo livro com sucesso', () => {
          const tituloUnico = `Memórias de um Algoritmo ${Date.now()}`
          cy.api({
               method: 'POST',
               url: 'books',
               headers: { 'Authorization': token },
               body: {
                    "title": tituloUnico,
                    "author": "Aluísio Azevedo",
                    "description": "Romance naturalista que retrata a vida em um cortiço",
                    "category": "Literatura Brasileira",
                    "isbn": "978-85-260-1320-6",
                    "editor": "Editora Ática",
                    "language": "Português",
                    "publication_year": 1890,
                    "pages": 312,
                    "format": "Físico",
                    "total_copies": 4,
                    "available_copies": 4
               }
          }).should((response) => {
               expect(response.status).to.equal(201);
               expect(response.body).to.have.property('message');
               expect(response.body.book).to.have.property('id');
               expect(response.body.book.title).to.equal(tituloUnico);
          })
     });
     it('POST - Deve validar mensagem de token de acesso necessário', () => {
          cy.api({
               method: 'POST',
               url: 'books',
               headers: { 'Authorization': '' },
               failOnStatusCode: false,
               body: {
                    "title": 'Memórias de um Algoritmo 3',
                    "author": "Aluísio Azevedo",
                    "description": "Romance naturalista que retrata a vida em um cortiço",
                    "category": "Literatura Brasileira",
                    "isbn": "978-85-260-1320-6",
                    "editor": "Editora Ática",
                    "language": "Português",
                    "publication_year": 1890,
                    "pages": 312,
                    "format": "Físico",
                    "total_copies": 4,
                    "available_copies": 4
               }
          }).should((response) => {
               expect(response.status).to.equal(401);
               expect(response.body.message).to.equal('Token de acesso necessário');
               
          })
     
     });

     // Objetivo: Garantir que dados inválidos são rejeitados ao adicionar um livro
     // Validar mensagens de erro apropriadas para dados faltantes ou incorretos
     it('POST - Deve rejeitar livro com dados inválidos', () => {
          cy.api({
               method: 'POST',
               url: 'books',
               headers: { 'Authorization': token },
               failOnStatusCode: false,
               body: {
                    "author": "Aluísio Azevedo",
                    "category": "Literatura Brasileira"
               }
          }).should((response) => {
               expect(response.status).to.equal(400);
               expect(response.body.message).to.equal("\"title\" is required");
          });
     });

     // Objetivo: Validar que um livro pode ser atualizado com sucesso
     // Verificar que apenas admin pode atualizar livros (validação de permissão)
     it('PUT - Deve atualizar um livro previamente cadastrado', () => {
          cy.api({
               method: 'PUT',
               url: 'books/20',
               headers: {'Authorization': token},
               body: {
                    "title": "A menina da estação",
                    "author": "Autor Atualizado",
                    "description": "Descrição atualizada do livro",
                    "category": "Categoria atualizada",
                    "editor": "Editora Atualizada",
                    "language": "Português",
                    "publication_year": 2000,
                    "pages": 300,
                    "format": "Físico",
                    "total_copies": 10,
                    "available_copies": 5
               } 
          }).should(response =>{
               expect(response.status).to.equal(200);
          })
     });

     it('PUT - Deve validar a mensagem de token de acesso necessário', () => {
          cy.api({
               method: 'PUT',
               url: 'books/20',
               headers: {'Authorization': ''},
               failOnStatusCode: false,
               body: {
                    "title": "A menina da estação",
                    "author": "Autor Atualizado",
                    "description": "Descrição atualizada do livro",
                    "category": "Categoria atualizada",
                    "editor": "Editora Atualizada",
                    "language": "Português",
                    "publication_year": 2000,
                    "pages": 300,
                    "format": "Físico",
                    "total_copies": 10,
                    "available_copies": 5
               } 
          }).should(response =>{
               expect(response.status).to.equal(401);
               expect(response.body.message).to.equal('Token de acesso necessário');
          })
     });

     // Objetivo: Validar que um livro pode ser removido do catálogo
     // Verificar que apenas admin pode deletar livros (validação de permissão)
     it('DELETE - Deve deletar um livro previamente cadastrado', () => {
          cy.cadastrarLivro(token).then(bookId => {
               cy.api({
                    method: 'DELETE',
                    url: `books/${bookId}`,
                    headers: { 'Authorization': token }
               }).should((response) => {
                    expect(response.status).to.equal(200);
                    expect(response.body.message).to.equal('Livro deletado com sucesso.');
               });
          });
     });

     it('DELETE - Deve validar mensagem de erro - Sem token', () => {
          cy.cadastrarLivro(token).then(bookId => {
               cy.api({
                    method: 'DELETE',
                    url: `books/${bookId}`,
                    failOnStatusCode: false,
                    headers: { 'Authorization': '' }/// Token vazio
               }).should((response) => {
                    expect(response.status).to.equal(401);
                    expect(response.body.message).to.equal('Token de acesso necessário');
                    
               });
          });
     });

});