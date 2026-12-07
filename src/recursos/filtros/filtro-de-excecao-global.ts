import {
  ArgumentsHost,
  Catch,
  ConsoleLogger,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';
//o catch assim captura todos os erros da aplicação: http, banco de dados, etc
//sempre que um new Error for instanciado, o catch dessa classe trabalha. 
//Se usar uma das classes de erro personalizadas do nest, essa classe é desconsiderada,
//esse filtro pode ser usado em todo app, mas se quiser usar num controller especifico, coloca @UseFilters(FiltroDeExcecao) no controller

/*

O HttpAdapterHost e, consequentemente, o httpAdapter, funcionam como uma camada de abstração. Pense nele como um "tradutor universal" ou uma interface comum entre a sua aplicação e a biblioteca de servidor que está rodando por baixo (seja ela o Express ou o Fastify).

Como vimos na aula, métodos como .status() ou .json() são específicos do Express. Se você estiver usando o Fastify, esses métodos não existem daquela forma, o que quebraria seu código.

O httpAdapter funciona da seguinte maneira:

Injeção de Dependência: Ao declarar o HttpAdapterHost no construtor do seu filtro, o NestJS injeta automaticamente a instância correta do adaptador baseada na biblioteca que você escolheu no arquivo principal da sua aplicação (o main.ts).

Padronização: Em vez de chamar métodos diretos da biblioteca (Express), você chama métodos que o NestJS define como padrão no httpAdapter. Por exemplo, quando usamos httpAdapter.reply(resposta, body, status), o NestJS verifica internamente: "Ah, estou rodando em cima do Express, então vou executar a lógica equivalente a .status().json()" ou "Estou rodando em cima do Fastify, então vou usar os métodos de resposta do Fastify".

Flexibilidade: Graças a essa abstração, você não precisa se preocupar com os detalhes técnicos de cada biblioteca. Seu código deixa de ser "acoplado" (preso) ao Express e passa a ser "desacoplado". Isso permite que, se um dia o projeto migrar para o Fastify, você não precise reescrever a lógica do seu filtro de exceção, pois ele continuará utilizando a mesma interface do httpAdapter.

Você consegue perceber, olhando para o seu filtro atual, como o uso do httpAdapter.getRequestUrl(requisicao) torna o código mais independente de qual framework estamos usando para obter a rota?



--------------

nao


----------


Compreendo. Vamos analisar de uma forma mais prática para ficar claro.

Imagine que você está em um aeroporto internacional. O httpAdapter é como um sistema de avisos sonoros que traduz mensagens para vários idiomas.

Quando você acessa uma rota na sua API (por exemplo, /pedidos), a informação da URL precisa ser extraída para que possamos colocá-la na mensagem de erro do nosso filtro.

Se estivéssemos usando apenas o Express, você faria algo como requisicao.url. Funciona perfeitamente, mas se você mudar para o Fastify, o objeto de requisição (request) do Fastify não possui exatamente a mesma estrutura do Express. A propriedade que contém a URL pode ter um nome diferente ou estar em um local diferente dentro do objeto.

Quando usamos httpAdapter.getRequestUrl(requisicao):

Você passa o objeto de requisição para o método.
O NestJS, que já sabe se você está usando Express ou Fastify, usa o "tradutor" correto para buscar essa URL dentro daquele objeto específico.
O método te devolve a string da URL (/pedidos) independentemente de onde ele teve que buscar isso.
Ou seja, em vez de você (o programador) ter que escrever um código "se for Express, faça X; se for Fastify, faça Y", o httpAdapter já faz esse trabalho de "tradução" para você. Ele esconde a complexidade de como cada biblioteca gerencia a requisição e te entrega apenas o resultado que você precisa.

Isso faz sentido para você? Pense nisso como uma forma de o seu código não precisar conhecer os detalhes internos do Express ou do Fastify, apenas saber que o httpAdapter sempre vai te entregar o que você pediu.
*/

@Catch()
export class FiltroDeExcecaoGlobal implements ExceptionFilter {
  //toda classe pré pronta de erro http do nest implementa ExceptionFilter
  constructor(
    private adapterHost: HttpAdapterHost,
    private loggerNativo: ConsoleLogger,
  ) { }

  catch(excecao: unknown, host: ArgumentsHost) {
    this.loggerNativo.error(excecao);

    const { httpAdapter } = this.adapterHost;

    const contexto = host.switchToHttp();
    const resposta = contexto.getResponse();
    const requisicao = contexto.getRequest();

    if ('usuario' in requisicao) {
      this.loggerNativo.log(`Rota acessada pelo usuário ${requisicao.usuario.sub}`)
    }

    const { status, body } =
      excecao instanceof HttpException
        ? {
          status: excecao.getStatus(),
          body: excecao.getResponse(),
        }
        : {
          status: HttpStatus.INTERNAL_SERVER_ERROR,
          body: {
            statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
            timestamp: new Date().toISOString(),
            path: httpAdapter.getRequestUrl(requisicao),
          },
        };

    httpAdapter.reply(resposta, body, status);
  }
}