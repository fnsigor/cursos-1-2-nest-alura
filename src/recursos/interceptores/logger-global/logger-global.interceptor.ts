import { CallHandler, ConsoleLogger, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import { RequisicaoComUsuario } from '../../../modulos/autenticacao/autenticacao/autenticacao.guard';
import { IncomingMessage } from 'http';

@Injectable()
export class LoggerGlobalInterceptor implements NestInterceptor {

  constructor(private logger: ConsoleLogger) {

  }

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {

    const contextoHttp = context.switchToHttp()

    const req = contextoHttp.getRequest<IncomingMessage | RequisicaoComUsuario>()

    const { method, url } = req

    this.logger.log(`${method} ${url}`)


    const response = contextoHttp.getResponse<IncomingMessage>()

    const { statusCode } = response

    const instantePreController = Date.now()

    return next.handle().pipe(
      tap(() => {
        if ('usuario' in req) {
          this.logger.log(`Rota acesada pelo usuario ${req.usuario.sub}`)
        }
        const tempoDeXeceucaoDaRota = Date.now() - instantePreController
        this.logger.log(`resposta: ${statusCode} -  ${tempoDeXeceucaoDaRota}ms`)
      })
    )
  }
}
