"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PageMetaDto = void 0;
class PageMetaDto {
    page;
    take;
    itemCount;
    pageCount;
    hasPreviousPage;
    hasNextPage;
    constructor({ pageOptionsDto, itemCount }) {
        this.page = pageOptionsDto.page;
        this.take = pageOptionsDto.take;
        this.itemCount = itemCount;
        this.pageCount = itemCount > 0 ? Math.ceil(itemCount / this.take) : 0;
        this.hasPreviousPage = this.page > 1;
        this.hasNextPage = this.pageCount > 0 && this.page < this.pageCount;
    }
}
exports.PageMetaDto = PageMetaDto;
//# sourceMappingURL=page-meta.dto.js.map