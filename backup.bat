@echo off
echo ============================================
echo INICIANDO RESPALDO DE FOODSTORE DELIVERY
echo ============================================

:: Cargar variables desde .env si existe
if exist .env (
    for /f "usebackq delims=" %%x in (.env) do set %%x
)

:: Obtener la fecha actual en formato YYYY-MM-DD de forma regionalmente independiente
for /f "tokens=2 delims==" %%I in ('wmic os get localdatetime /value 2^>nul') do set datetime=%%I
if "%datetime%"=="" (
    :: Fallback en caso de que wmic no esté disponible
    set FECHA=%date:/=-%
) else (
    set FECHA=%datetime:~0,4%-%datetime:~4,2%-%datetime:~6,2%
)

set CARPETA_DESTINO=resguardos_tpi\%FECHA%

if not exist "%CARPETA_DESTINO%" (
    mkdir "%CARPETA_DESTINO%"
    echo Directorio creado: %CARPETA_DESTINO%
) else (
    echo Directorio de destino ya existente: %CARPETA_DESTINO%
)

echo.
echo Descargando datos desde MongoDB Atlas...
if "%MONGO_URI%"=="" (
    echo Error: No se pudo encontrar o cargar MONGO_URI desde el archivo .env.
    goto final
)

mongodump --uri="%MONGO_URI%" --out="%CARPETA_DESTINO%"

if %ERRORLEVEL% equ 0 (
    echo.
    echo ============================================
    echo   BACKUP FINALIZADO EXITOSAMENTE
    echo   Los archivos estan en: %CARPETA_DESTINO%
    echo ============================================
) else (
    echo.
    echo ============================================
    echo   ERROR: Ocurrio un error al ejecutar mongodump.
    echo   Por favor, verifique que MongoDB Database Tools
    echo   este instalado y agregado al PATH de su sistema.
    echo ============================================
)

:final
pause