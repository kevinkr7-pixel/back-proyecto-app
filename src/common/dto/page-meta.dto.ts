import type { PageOptionsDto } from './page-options.dto';

interface PageMetaParameters {
  pageOptionsDto: PageOptionsDto;
  itemCount: number;
}

export class PageMetaDto {
  readonly page: number;
  readonly take: number;
  readonly itemCount: number;
  readonly pageCount: number;
  readonly hasPreviousPage: boolean;
  readonly hasNextPage: boolean;

  constructor({ pageOptionsDto, itemCount }: PageMetaParameters) {
    this.page = pageOptionsDto.page;
    this.take = pageOptionsDto.take;
    this.itemCount = itemCount;
    this.pageCount = itemCount > 0 ? Math.ceil(itemCount / this.take) : 0;
    this.hasPreviousPage = this.page > 1;
    this.hasNextPage = this.pageCount > 0 && this.page < this.pageCount;
  }
}

