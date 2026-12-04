/**
 * @format
 */

import React, {useState} from 'react';
import {AppRegistry} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import App from './App';
import {sqliteStorage} from './src/db';
import {name as appName} from './app.json';

function openLegacyStorage() {
  try {
    // Keep AsyncStorage as a fallback if the legacy native module cannot load.
    const {open} = require('@op-engineering/op-sqlite');
    const db = open({name: 'redthread.db'});
    return sqliteStorage({
      run: (sql, params) => { db.executeSync(sql, params); },
      all: (sql, params) => db.executeSync(sql, params).rows ?? [],
    });
  } catch {
    return AsyncStorage;
  }
}

function LegacyApp() {
  const [storage] = useState(openLegacyStorage);
  return <App storage={storage} />;
}

AppRegistry.registerComponent(appName, () => LegacyApp);
