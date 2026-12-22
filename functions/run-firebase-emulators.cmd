@echo off
rem Firebase emulators require Java 21 or above.    
rem --set "JAVA_HOME=C:\Program Files\Java\jdk-25"
rem set "PATH=%JAVA_HOME%\bin;%PATH%"

firebase emulators:start --only functions,firestore --inspect-functions=9229