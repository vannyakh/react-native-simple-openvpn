import React, { useState, useEffect, useRef } from 'react';
import { SafeAreaView, StyleSheet, Platform, View, ScrollView, Text, Button } from 'react-native';
import RNSimpleOpenvpn, { addVpnStateListener, removeVpnStateListener } from 'react-native-simple-openvpn';

const isIPhone = Platform.OS === 'ios';
const PRIMARY_COLOR = 'skyblue';

export default function Index() {
  const [log, setLog] = useState('');
  const logScrollView = useRef<ScrollView>(null);

  useEffect(() => {
    let isMounted = true;

    const observeVpn = async () => {
      if (isIPhone) {
        await RNSimpleOpenvpn.observeState();
      }

      addVpnStateListener((e) => {
        if (isMounted) {
          updateLog(JSON.stringify(e, undefined, 2));
        }
      });
    };

    observeVpn();

    return () => {
      isMounted = false;
      if (isIPhone) {
        RNSimpleOpenvpn.stopObserveState();
      }
      removeVpnStateListener();
    };
  }, []);

  async function startOvpn() {
    try {
      await RNSimpleOpenvpn.connect({
        remoteAddress: '',
        ovpnFileName: 'Japan', // Japan or Russian (android assets folder)
        assetsPath: '',
        notificationTitle: 'RNSimpleOpenVPN',
        compatMode: RNSimpleOpenvpn.CompatMode.OVPN_TWO_THREE_PEER,
        providerBundleIdentifier: 'com.your.network.extension.bundle.id',
        localizedDescription: 'TestRNSimpleOvpn',
      });
    } catch (error) {
      updateLog(error instanceof Error ? error.message : String(error));
    }
  }

  async function stopOvpn() {
    try {
      await RNSimpleOpenvpn.disconnect();
    } catch (error) {
      updateLog(error instanceof Error ? error.message : String(error));
    }
  }

  function printVpnState() {
    updateLog(JSON.stringify(RNSimpleOpenvpn.VpnState, undefined, 2));
  }

  interface UpdateLogParams {
    newLog: string;
  }

  function updateLog(newLog: string): void {
    const now: string = new Date().toLocaleTimeString();
    setLog((prevLog: string) => `${prevLog}\n[${now}] ${newLog}`);
  }

  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <View style={styles.btnContainer}>
        <Button title="Connect" color={PRIMARY_COLOR} onPress={startOvpn} />
        <Button title="Disconnect" color={PRIMARY_COLOR} onPress={stopOvpn} />
        <Button title="Vpn State" color={PRIMARY_COLOR} onPress={printVpnState} />
        <Button title="Clean Log" color={PRIMARY_COLOR} onPress={() => setLog('')} />
      </View>
      <View style={styles.logContainer}>
        <ScrollView
          ref={logScrollView}
          style={styles.logScroll}
          onContentSizeChange={() => {
            if (logScrollView.current) {
              logScrollView.current.scrollToEnd({ animated: true });
            }
          }}
        >
          <Text>{log}</Text>
        </ScrollView>
      </View>
    </View>
  );
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: '20%',
    alignItems: 'center',
  },
  btnContainer: {
    width: '80%',
    height: '25%',
    justifyContent: 'space-between',
  },
  logContainer: {
    width: '80%',
    height: '50%',
    borderColor: PRIMARY_COLOR,
    borderWidth: 2,
    marginTop: 10,
    padding: 10,
  },
  logScroll: {
    flex: 1,
  },
});
