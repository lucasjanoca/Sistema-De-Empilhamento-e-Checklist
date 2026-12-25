# Sistema de Empilhadores e Checklist — InfoTech.io

Produto próprio da InfoTech.io para gestão de paletes: equipamentos, corredores, painel, requisições, histórico, auditoria e Checklist.

## Endereços

- [Paletes](https://infotech-io.com.br/sistemas/empilhadores/)
- [Checklist](https://infotech-io.com.br/sistemas/checklist/)

## Como funciona

O sistema abre direto, sem crachá e sem senha, com dados inventados. `empilhadores/assets/demo.js` guarda tudo na memória da página: nenhuma chamada é feita ao servidor e tudo volta ao início ao recarregar.

`shared/supabase-accounts.js` guarda a ligação com o servidor para quando um cliente contratar a operação real. As páginas publicadas não carregam esse arquivo.
