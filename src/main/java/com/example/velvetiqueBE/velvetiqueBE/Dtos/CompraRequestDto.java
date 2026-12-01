package com.example.velvetiqueBE.velvetiqueBE.Dtos;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.util.List;

public record CompraRequestDto(
        Long idDireccion,
        @NotEmpty List<@Valid Item> items) {

    public record Item(
            @NotNull Long idProducto,
            @NotNull @Min(1) Integer cantidad) {
    }
}
