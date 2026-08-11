// ***********************************************
// This example commands.js shows you how to
// create various custom commands and overwrite
// existing commands.
//
// For more comprehensive examples of custom
// commands please read more here:
// https://on.cypress.io/custom-commands
// ***********************************************
//
//
// -- This is a parent command --
// Cypress.Commands.add('login', (email, password) => { ... })
//
//
// -- This is a child command --
// Cypress.Commands.add('drag', { prevSubject: 'element'}, (subject, options) => { ... })
//
//
// -- This is a dual command --
// Cypress.Commands.add('dismiss', { prevSubject: 'optional'}, (subject, options) => { ... })
//
//
// -- This will overwrite an existing command --
// Cypress.Commands.overwrite('visit', (originalFn, url, options) => { ... })

Cypress.Commands.add('geraToken', (email, senha) => {
    cy.request({
        method: 'POST', 
        url: 'login', 
        body: {
            email: email,
            password: senha
        }
    }).then((response) => {
       expect(response.status).to.equal(200) 
       return response.body.token
    })
 })

 Cypress.Commands.add('cadastrarUsuario', (nome, email, senha) =>{
        cy.api({
            method: 'POST',
            url: 'users',
            body: {
                "name": nome,
                "email": email,
                "password": senha
            }
        }).then(response => {
            expect(response.status).to.equal(201)
            return response.body.user.id
        })
 })
 
 Cypress.Commands.add('cadastrarLivro', (token) => {
    cy.api({
        method: 'POST',
        url: 'books',
        headers: { 'Authorization': token },
        body: {
            "title": `Livro para Deletar ${Date.now()}`,
            "author": "Autor Teste",
            "description": "Descrição temporária",
            "category": "Literatura Brasileira",
            "isbn": "978-85-260-1320-6",
            "editor": "Editora Teste",
            "language": "Português",
            "publication_year": 2024,
            "pages": 150,
            "format": "Físico",
            "total_copies": 2,
            "available_copies": 2
        }
    }).then(response => {
        expect(response.status).to.equal(201)
        return response.body.book.id
    })
})