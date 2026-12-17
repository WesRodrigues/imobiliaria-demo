# Vértice Imóveis — demonstração
Catálogo estático responsivo com pesquisa, filtro de finalidade/tipo/bairro/preço, ordenação, galeria e links individuais. Marca, imóveis e imagens são fictícios.

## Cloudflare Workers
Importe este repositório e use o comando de deploy `npx wrangler deploy`. Não é necessário comando de build ou servidor dedicado. O Worker entrega as imagens públicas da planilha no mesmo domínio do site. O arquivo wrangler.jsonc configura os arquivos estáticos.

## Editar catálogo
[Cadastro no Google Sheets](https://docs.google.com/spreadsheets/d/13gxtNWWq1cRKqIdZYZkk0g2M7MWn7dMQhQdHwueOKQM/edit).
- Compartilhe como **Qualquer pessoa com o link / Leitor** para o catálogo público ler os dados. Nunca coloque dados privados nesta planilha.
- Mantenha a aba Imoveis, colunas B:Q, cabeçalho na linha 5. Cadastre a partir da linha 6, até a linha 500.
- Cada imóvel precisa de código único. Preço e áreas são números. Finalidade Venda ou Locação. Status Disponível para exibir, Vendido/Alugado/Inativo para ocultar. Destaque Sim ou Não.
- Fotos: selecione a célula da coluna P (principal) ou Q (adicional) e use **Inserir → Imagem → Inserir imagem na célula**. Carregue uma foto, sem precisar de links. Também são aceitas URLs HTTPS diretas e nomes de arquivos da raiz. Não use links de visualização do Drive.
- O site consulta a planilha via Google Apps Script ao abrir e a cada minuto. A implantação executa como proprietário, com acesso público somente aos registros disponíveis do catálogo, e gera URLs temporárias para as imagens das células. Em caso de falha inicial, busca os campos de texto pelo Google Sheets. Se indisponível, mostra os dados fictícios locais ou o último catálogo carregado.
- Para um cliente real, defina o número em WHATSAPP no index.html (DDI + DDD + número), substitua marca, dados e fotos e retire os avisos de demonstração. Nesta demo, o WhatsApp permite escolher destinatário.
