import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  Post,
  Put,
  Req,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ProdutoRepository } from './produto.repository';
import { CriaProdutoDTO } from './dto/CriaProduto.dto';
import { AtualizaProdutoDTO } from './dto/ListaProduto.dto';
import { ProdutoService } from './produto.service';
import { CACHE_MANAGER, CacheInterceptor, CacheTTL } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';
import { ProdutoEntity } from './produto.entity';
import { AutenticacaoGuard, type RequisicaoComUsuario } from '../modulos/autenticacao/autenticacao/autenticacao.guard';
import { CustomLogger } from '../modulos/logger/custom-logger.service';

@UseGuards(AutenticacaoGuard)//um guard no controler afeta todas as rotas
@Controller('produtos')
export class ProdutoController {
  constructor(
    private readonly produtoRepository: ProdutoRepository,
    private readonly produtoService: ProdutoService,
    private readonly loggerCustomizado: CustomLogger,
    @Inject(CACHE_MANAGER) private readonly cacheManager: Cache,
  ) { }

  @Post()
  //@UseGuards(AutenticacaoGuard) um guard numa rota afeta só a rota
  async criaNovo(
    @Req() req: RequisicaoComUsuario,
    @Body() dadosProduto: CriaProdutoDTO
  ) {
    const usuarioId = req.usuario.sub
    const produtoCadastrado = await this.produtoService.criaProduto(
      usuarioId,
      dadosProduto,
    );

    return {
      mensagem: 'Produto criado com sucesso.',
      produto: produtoCadastrado,
    };
  }

  @Get()
  @UseInterceptors(CacheInterceptor)
  @CacheTTL(60 * 500)
  async listaTodos() {
    return this.produtoService.listaTodos();
  }

  @Get('/:id')
  async buscaPorId(@Param('id') id: string) {

    let produto = await this.cacheManager.get<ProdutoEntity>(`produto-${id}`)

    if (!produto) {
      produto = await this.produtoService.buscaPorId(id);
      await this.cacheManager.set(`produto-${id}`, produto);
    }

    const logFormatado = this.loggerCustomizado.formataLog(produto.nome, produto.quantidadeDisponivel, produto.valor)
    console.log(logFormatado)
    return { mensagem: 'produto achado', produto };
  }

  @Put('/:id')
  async atualiza(
    @Param('id') id: string,
    @Body() dadosProduto: AtualizaProdutoDTO,
  ) {
    const produtoAlterado = await this.produtoRepository.atualiza(
      id,
      dadosProduto,
    );

    return {
      mensagem: 'produto atualizado com sucesso',
      produto: produtoAlterado,
    };
  }

  @Delete('/:id')
  async remove(@Param('id') id: string) {
    const produtoRemovido = await this.produtoRepository.remove(id);

    return {
      mensagem: 'produto removido com sucesso',
      produto: produtoRemovido,
    };
  }
}