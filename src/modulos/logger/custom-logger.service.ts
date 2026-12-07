import { ConsoleLogger, Injectable } from '@nestjs/common';

@Injectable()
export class CustomLogger extends ConsoleLogger {
  formataLog(nome: string, quantidade: number, valor: number) {
    return `\x1b[TEXT_COLOR_CODE;BACKGROUND_COLOR_CODEm LOCAL: ${this.context} - NOME: ${nome} - QUANTIDADE: ${quantidade} - PREÇO: ${valor} - TIMESTAMP ${this.getTimestamp()}`;
  }
}