# Fuente modular de `styles.css`

`styles.css` sigue siendo el archivo servido por `index.html`. Las partes de esta carpeta conservan exactamente la cascada original, incluyendo overrides historicos que hoy son necesarios para mantener el aspecto actual.

Para editar estilos:

```powershell
.\tools\build-source.ps1
.\tools\verify-project.ps1
```

La consolidacion/agresiva eliminacion de reglas duplicadas se dejo fuera de esta revision porque podria cambiar el layout visual. El objetivo de esta fase es hacer el CSS navegable sin alterar ni un pixel del runtime actual.
