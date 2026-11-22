import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsNotEmpty,
  IsNumber,
  IsString,
  IsUrl,
  IsUUID,
  IsOptional,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { CategoriaUnica } from '../validacao/categoria-unica.validator';
import { UsuarioExiste } from '../validacao/usuario-existe.validator';
import { ProdutoEntity } from '../produto.entity';

export class CaracteristicaProdutoDTO {

  id: string

  @IsString()
  @IsNotEmpty({ message: 'Nome da cadasterística não pode ser vazio' })
  nome: string;

  @IsString()
  @IsNotEmpty({ message: 'Descrição da característica não pode ser vazio' })
  descricao: string;

  produto: ProdutoEntity
}

export class ImagemProdutoDTO {

  id: string

  @IsUrl(undefined, { message: 'URL Inválida' })
  url: string;

  @IsString()
  @IsNotEmpty({ message: 'Descrição da imagem não pode ser vazia' })
  descricao: string;

  produto: ProdutoEntity
}

export class CriaProdutoDTO {
  @IsString()
  nome: string;

  @IsNumber({ maxDecimalPlaces: 2, allowNaN: false, allowInfinity: false })
  @Min(1, { message: 'O valor precisa ser maior que zero' })
  valor: number;

  @IsNumber()
  @Min(0, { message: 'Quantidade mínima inválida' })
  quantidadeDisponivel: number;

  @IsString()
  @IsNotEmpty({ message: 'Descrição do produto não pode ser vazia ' })
  @MaxLength(1000, {
    message: 'Descrição não pode ter mais que 1000 caracteres',
  })
  descricao: string;

  @ValidateNested()
  @IsArray()
  @ArrayMinSize(3)
  @IsOptional()
  @Type(() => CaracteristicaProdutoDTO)
  caracteristicas: CaracteristicaProdutoDTO[];

  @ValidateNested()
  @IsArray()
  @ArrayMinSize(1)
  @IsOptional()
  @Type(() => ImagemProdutoDTO)
  imagens: ImagemProdutoDTO[];

  @IsString()
  @IsNotEmpty({ message: 'Categoria do produto não pode ser vazia' })
  @CategoriaUnica({ message: 'Já existe produto com essa categoria' })
  categoria: string;

  // @IsUUID(undefined, { message: 'ID de usuário inválido' })
  // @UsuarioExiste({ message: 'usuário nao existe' })
  //a rota é autenticada, então esse ID vai estar no token jwt
  // usuarioId: string;
}