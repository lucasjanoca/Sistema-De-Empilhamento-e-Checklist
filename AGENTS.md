# Sistema de Empilhadores e Checklist — regras do projeto

Produto da InfoTech.io. Vale para pessoas e para assistentes de IA que mexerem no código.

## Segurança
1. Nunca colocar no código, nos testes ou nos commits: senhas (nem de exemplo), chaves, tokens, nomes de empresas ou dados reais de pessoas.
2. A demonstração (`?demo`) usa só dados inventados e não faz nenhuma chamada ao servidor.
3. O navegador não decide permissão: conta, perfil, trava de palete e reserva de equipamento são conferidos no servidor.
4. Na dúvida ou em erro de rede, o sistema bloqueia a ação e avisa. Nunca mostra sucesso sem confirmação.

## Mudanças
1. Trabalhar em branch e pull request; a `main` só recebe o que passou nos testes.
2. Fazer a menor correção que resolve, com teste de regressão e dados inventados.
3. Rodar `node --test tests/*.test.js` antes de enviar.
