plugins { kotlin("jvm") version "2.0.21"; application }
repositories { mavenCentral() }
kotlin { jvmToolchain(17) }
dependencies { testImplementation(kotlin("test")) }
tasks.test { useJUnitPlatform() }
application { mainClass.set("portfolio.MainKt") }
