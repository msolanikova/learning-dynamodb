import {DynamoDBClient} from "@aws-sdk/client-dynamodb";
import {DynamoDBDocumentClient} from "@aws-sdk/lib-dynamodb";
import {fromIni} from "@aws-sdk/credential-providers";

const clientConfig = {
    region: 'us-east-1',
    endpoint: "http://localhost:8000",
    credentials: fromIni({profile: 'local'})
};

export function dynamoClient() {
    return DynamoDBDocumentClient.from(new DynamoDBClient(clientConfig), {
        marshallOptions: {
            convertClassInstanceToMap: true,
            removeUndefinedValues: true
        }
    });
}

export function dynamoDB() {
    return new DynamoDBClient(clientConfig);
}
