1. [Download Keycloak](https://www.keycloak.org/getting-started/getting-started-zip#_download_keycloak) and extract to 
destination of choice (will be referenced as: `<KEYCLOAK_ROOT>`).
2. Clone and checkout https://github.com/teamhanko/hanko-keycloak-plugin
3. Build the plugin: `mvn clean package`
4. Copy `/hanko-plugin-keycloak/target/hanko-plugin-keycloak.jar` to `<KEYCLOAK_ROOT>/providers/hanko-keycloak-plugin.jar`
5. [Start Keycloak](https://www.keycloak.org/getting-started/getting-started-zip#_start_keycloak)
6. [Create an admin user](https://www.keycloak.org/getting-started/getting-started-zip#_create_an_admin_user)
7. [Log in to the Admin Console](https://www.keycloak.org/getting-started/getting-started-zip#_log_in_to_the_admin_console)
8. Create a realm:
   1. Open the [Keycloak Admin Console](http://localhost:8080/admin).
   2. Click the word `master` in the top-left corner, then click `Create realm`.  
   3. Under `Resource file`, click `Browse` and select the `react-keycloak.json` file in the root of this project.
   4. Click `Create`.
9. In the root of this project run: `npm install` and then `npm run dev`.
