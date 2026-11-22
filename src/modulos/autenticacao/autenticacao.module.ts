import { Module } from '@nestjs/common';
import { AutenticacaoService } from './autenticacao.service.js';
import { AutenticacaoController } from './autenticacao.controller.js';
import { UsuarioModule } from '../../usuario/usuario.module.js';
import { JwtModule } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

@Module({
  controllers: [AutenticacaoController],
  providers: [AutenticacaoService],
  imports: [
    UsuarioModule,
    JwtModule.registerAsync({
      useFactory: (configService: ConfigService) => {
        return {
          secret: configService.get<string>('JWT_SECRET'),
          signOptions: { expiresIn: '72h' },
        }
      },
      inject: [ConfigService],
      global: true,
    }),
  ]
})
export class AutenticacaoModule { }
